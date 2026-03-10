import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import './App.css'

type FacingMode = 'environment' | 'user' // environment=背面カメラ, user=前面カメラ

function App() {
  const videoRef = useRef<HTMLVideoElement>(null) // カメラ映像を流す<video>要素への参照
  const canvasRef = useRef<HTMLCanvasElement>(null) // QR解析用フレームを描画する<canvas>への参照
  const animFrameRef = useRef<number>(0) // requestAnimationFrameのIDを保持（キャンセル用）

  const [result, setResult] = useState('') // 読み取ったQRコードの内容
  const [scanning, setScanning] = useState(false) // カメラが起動中かどうか
  const [facing, setFacing] = useState<FacingMode>('user') // 現在選択中のカメラ方向
  const [error, setError] = useState('') // カメラアクセスエラーメッセージ

  /** カメラを停止し、スキャンループを終了する */
  const stopCamera = () => {
    cancelAnimationFrame(animFrameRef.current)
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(t => t.stop()) // 全トラック（映像）を停止
      videoRef.current.srcObject = null
    }
    setScanning(false)
  }

  /** 指定したカメラ方向でカメラを起動する */
  const startCamera = async (facingMode: FacingMode) => {
    setError('')

    // 既存のストリームが残っていれば先に停止する
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
    }

    try {
      // カメラの映像ストリームを取得
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
      })
      if (!videoRef.current) return
      videoRef.current.srcObject = stream
      await videoRef.current.play() // 再生完了を待ってからスキャン開始
      setScanning(true)
    } catch (e) {
      // 権限拒否や対応カメラなしの場合
      setError('カメラへのアクセスが拒否されました。ブラウザの設定を確認してください。')
      console.error(e)
    }
  }

  /** 前面カメラ ↔ 背面カメラを切り替える */
  const toggleFacing = () => {
    const next: FacingMode = facing === 'user' ? 'environment' : 'user'
    setFacing(next)
    startCamera(next)
  }

  /**
   * スキャンループ
   * scanningがtrueの間、requestAnimationFrameで毎フレーム映像を解析し
   * QRコードが見つかったらresultに追記してカメラを停止する
   */
  useEffect(() => {
    if (!scanning) return

    const scan = () => {
      const video = videoRef.current
      const canvas = canvasRef.current

      // 映像データが揃っていなければ次のフレームを待つ
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        animFrameRef.current = requestAnimationFrame(scan)
        return
      }

      // 映像の現在フレームをcanvasに描画してピクセルデータを取得
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      // jsQRでQRコードを探す
      const code = jsQR(imageData.data, imageData.width, imageData.height)
      if (code) {
        // 読み取り成功：既存の結果があれば改行して追記
        setResult(prev => prev ? prev + '\n' + code.data : code.data)
        stopCamera() // プレビューを閉じる
        return
      }

      // QRコードが見つからなければ次のフレームへ
      animFrameRef.current = requestAnimationFrame(scan)
    }

    animFrameRef.current = requestAnimationFrame(scan)

    // scanningがfalseになったときにループを止める
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [scanning])

  // コンポーネントのアンマウント時にカメラを確実に停止
  useEffect(() => () => stopCamera(), [])

  return (
    <div className="container">
      <h1>QR コードリーダー</h1>

      {/*
        video と canvas は常にDOMに存在させる。
        条件レンダリングで要素を切り替えると ref が一瞬 null になり
        カメラ起動に失敗することがあるため、CSSで表示/非表示を制御する。
      */}
      <div className={`preview-wrapper${scanning ? '' : ' hidden'}`}>
        <video ref={videoRef} className="preview" playsInline muted />
        <button className="flip-btn" onClick={toggleFacing} title="カメラ切替">
          🔄
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden" />

      <div className="controls">
        {!scanning ? (
          <button onClick={() => startCamera(facing)}>QRコード読取</button>
        ) : (
          <button onClick={stopCamera} className="stop">キャンセル</button>
        )}
        <button onClick={() => setResult('')} disabled={!result}>
          クリア
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <label htmlFor="output">読み取り結果</label>
      <textarea
        id="output"
        value={result}
        onChange={e => setResult(e.target.value)}
        rows={6}
        placeholder="QR コードをカメラに向けると、ここに内容が表示されます"
      />
    </div>
  )
}

export default App
