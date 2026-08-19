import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/PixelArt.module.css'

const WORK_SIZE = 480
const SIZES = [16, 32, 64]

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

function autoRefColor(imageData) {
  const { width: w, height: h, data } = imageData
  let r = 0, g = 0, b = 0, count = 0
  for (let x = 0; x < w; x++) {
    for (const y of [0, h - 1]) {
      const o = (y * w + x) * 4
      r += data[o]; g += data[o + 1]; b += data[o + 2]; count++
    }
  }
  for (let y = 1; y < h - 1; y++) {
    for (const x of [0, w - 1]) {
      const o = (y * w + x) * 4
      r += data[o]; g += data[o + 1]; b += data[o + 2]; count++
    }
  }
  return { r: r / count, g: g / count, b: b / count }
}

function removeBackground(imageData, refColor, tolerance) {
  const { width: w, height: h, data } = imageData
  const threshold = (tolerance / 100) * Math.sqrt(3 * 255 * 255)
  const visited = new Uint8Array(w * h)
  const queue = new Int32Array(w * h)
  let qHead = 0, qTail = 0

  const idx = (x, y) => y * w + x
  const withinTol = (i) => {
    const o = i * 4
    return colorDist(data[o], data[o + 1], data[o + 2], refColor.r, refColor.g, refColor.b) <= threshold
  }

  for (let x = 0; x < w; x++) {
    for (const y of [0, h - 1]) {
      const i = idx(x, y)
      if (!visited[i] && withinTol(i)) { visited[i] = 1; queue[qTail++] = i }
    }
  }
  for (let y = 0; y < h; y++) {
    for (const x of [0, w - 1]) {
      const i = idx(x, y)
      if (!visited[i] && withinTol(i)) { visited[i] = 1; queue[qTail++] = i }
    }
  }

  while (qHead < qTail) {
    const i = queue[qHead++]
    const x = i % w
    const y = (i / w) | 0
    const neighbors = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
      const ni = idx(nx, ny)
      if (visited[ni]) continue
      if (withinTol(ni)) { visited[ni] = 1; queue[qTail++] = ni }
    }
  }

  for (let i = 0; i < w * h; i++) {
    if (visited[i]) data[i * 4 + 3] = 0
  }
  return imageData
}

function drawSquareCover(ctx, img, size) {
  const iw = img.width
  const ih = img.height
  const scale = Math.max(size / iw, size / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = (size - dw) / 2
  const dy = (size - dh) / 2
  ctx.clearRect(0, 0, size, size)
  ctx.drawImage(img, dx, dy, dw, dh)
}

function downloadCanvas(canvas, filename) {
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }, 'image/png')
}

export default function PixelArt() {
  const sourceCanvasRef = useRef(null)
  const outputCanvasRef = useRef(null)
  const fileInputRef = useRef(null)

  const [imgLoaded, setImgLoaded] = useState(false)
  const [size, setSize] = useState(32)
  const [bgRemoval, setBgRemoval] = useState(true)
  const [tolerance, setTolerance] = useState(35)
  const [crisp, setCrisp] = useState(true)
  const [pickMode, setPickMode] = useState(false)
  const [customColor, setCustomColor] = useState(null)
  const [exportScale, setExportScale] = useState(8)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const scaleOptions = [1, 2, 4, 8, 16, 32].filter((s) => size * s <= 1024)

  useEffect(() => {
    const best = scaleOptions.reduce((b, s) =>
      Math.abs(size * s - 256) < Math.abs(size * b - 256) ? s : b, scaleOptions[0])
    setExportScale(best)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  useEffect(() => {
    if (!imgLoaded) return
    const t = setTimeout(() => reprocess(), 80)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgLoaded, size, bgRemoval, tolerance, crisp, customColor])

  function reprocess() {
    const srcCanvas = sourceCanvasRef.current
    const outCanvas = outputCanvasRef.current
    if (!srcCanvas || !outCanvas) return

    outCanvas.width = size
    outCanvas.height = size

    const srcCtx = srcCanvas.getContext('2d')
    const srcData = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height)

    let workCanvas
    if (bgRemoval) {
      const cloned = new ImageData(new Uint8ClampedArray(srcData.data), srcData.width, srcData.height)
      const ref = customColor || autoRefColor(srcData)
      removeBackground(cloned, ref, tolerance)
      workCanvas = document.createElement('canvas')
      workCanvas.width = srcCanvas.width
      workCanvas.height = srcCanvas.height
      workCanvas.getContext('2d').putImageData(cloned, 0, 0)
    } else {
      workCanvas = srcCanvas
    }

    const outCtx = outCanvas.getContext('2d')
    outCtx.clearRect(0, 0, size, size)
    outCtx.imageSmoothingEnabled = true
    outCtx.imageSmoothingQuality = 'high'
    outCtx.drawImage(workCanvas, 0, 0, size, size)

    if (crisp) {
      const outData = outCtx.getImageData(0, 0, size, size)
      const d = outData.data
      for (let i = 3; i < d.length; i += 4) {
        d[i] = d[i] < 128 ? 0 : 255
      }
      outCtx.putImageData(outData, 0, 0)
    }
  }

  function loadFile(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('画像ファイルを選択してください')
      return
    }
    setError('')
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const canvas = sourceCanvasRef.current
      canvas.width = WORK_SIZE
      canvas.height = WORK_SIZE
      const ctx = canvas.getContext('2d')
      drawSquareCover(ctx, img, WORK_SIZE)
      URL.revokeObjectURL(url)
      setCustomColor(null)
      setImgLoaded(true)
    }
    img.onerror = () => {
      setError('画像を読み込めませんでした')
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  function handleFileInput(e) {
    loadFile(e.target.files?.[0])
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    loadFile(e.dataTransfer.files?.[0])
  }

  function handleSourceClick(e) {
    if (!pickMode) return
    const canvas = sourceCanvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor((e.clientX - rect.left) * scaleX)))
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor((e.clientY - rect.top) * scaleY)))
    const ctx = canvas.getContext('2d')
    const px = ctx.getImageData(x, y, 1, 1).data
    setCustomColor({ r: px[0], g: px[1], b: px[2] })
    setPickMode(false)
  }

  function handleReset() {
    setImgLoaded(false)
    setCustomColor(null)
    setPickMode(false)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleDownloadNative() {
    downloadCanvas(outputCanvasRef.current, `neko-dot-${size}x${size}.png`)
  }

  function handleDownloadScaled() {
    const src = outputCanvasRef.current
    const scaled = document.createElement('canvas')
    scaled.width = size * exportScale
    scaled.height = size * exportScale
    const ctx = scaled.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(src, 0, 0, scaled.width, scaled.height)
    downloadCanvas(scaled, `neko-dot-${size}x${size}_x${exportScale}.png`)
  }

  return (
    <>
      <Head>
        <title>ねこドット絵メーカー｜かいざー</title>
        <meta name="description" content="猫の写真をアップロードして、背景透過のドット絵（16×16/32×32/64×64）に変換できる無料ツール。" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/icon.png" />
      </Head>

      <main className={styles.page}>
        <div className={styles.container}>
          <Link href="/" className={styles.backLink}>← ホームに戻る</Link>

          <header className={styles.header}>
            <span className={styles.label}>TOOL</span>
            <h1 className={styles.title}>🐱 ねこドット絵メーカー</h1>
            <p className={styles.sub}>
              猫の写真をアップロードすると、背景を透過したドット絵に変換できます。<br />
              サイズは16×16・32×32・64×64から選べます。すべてブラウザ内で処理され、画像は外部に送信されません。
            </p>
          </header>

          {!imgLoaded && (
            <div
              className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <p className={styles.dropzoneIcon}>📷</p>
              <p className={styles.dropzoneText}>タップまたはドラッグ＆ドロップで<br />猫の写真をアップロード</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                className={styles.fileInput}
              />
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          <div className={imgLoaded ? styles.workArea : styles.hidden}>
            <div className={styles.previewRow}>
              <div className={styles.previewBlock}>
                <p className={styles.previewLabel}>元画像{pickMode ? '（背景をクリックして指定）' : ''}</p>
                <canvas
                  ref={sourceCanvasRef}
                  onClick={handleSourceClick}
                  className={`${styles.sourceCanvas} ${pickMode ? styles.picking : ''}`}
                />
              </div>
              <div className={styles.previewBlock}>
                <p className={styles.previewLabel}>ドット絵プレビュー</p>
                <div className={styles.checkerWrap}>
                  <canvas
                    ref={outputCanvasRef}
                    className={styles.outputCanvas}
                    style={{ width: 256, height: 256 }}
                  />
                </div>
              </div>
            </div>

            <div className={styles.controls}>
              <div className={styles.controlGroup}>
                <p className={styles.controlTitle}>サイズ</p>
                <div className={styles.sizeBtns}>
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`${styles.sizeBtn} ${size === s ? styles.sizeBtnActive : ''}`}
                      onClick={() => setSize(s)}
                    >
                      {s}×{s}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlGroup}>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={bgRemoval} onChange={(e) => setBgRemoval(e.target.checked)} />
                  背景を透過する
                </label>

                {bgRemoval && (
                  <>
                    <label className={styles.sliderRow}>
                      透過の強さ：{tolerance}
                      <input
                        type="range"
                        min={5}
                        max={100}
                        value={tolerance}
                        onChange={(e) => setTolerance(Number(e.target.value))}
                      />
                    </label>
                    <div className={styles.eyedropRow}>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() => setPickMode((p) => !p)}
                      >
                        {pickMode ? 'キャンセル' : '🎯 背景色をスポイトで指定'}
                      </button>
                      {customColor && (
                        <>
                          <span
                            className={styles.colorSwatch}
                            style={{ background: `rgb(${customColor.r},${customColor.g},${customColor.b})` }}
                          />
                          <button type="button" className={styles.linkBtn} onClick={() => setCustomColor(null)}>
                            自動検出に戻す
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}

                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={crisp} onChange={(e) => setCrisp(e.target.checked)} />
                  エッジをくっきりさせる（推奨）
                </label>
              </div>

              <div className={styles.controlGroup}>
                <p className={styles.controlTitle}>保存</p>
                <div className={styles.downloadRow}>
                  <button type="button" className={styles.btnGhost} onClick={handleDownloadNative}>
                    実寸で保存（{size}×{size}px）
                  </button>
                  <div className={styles.scaledDownload}>
                    <select
                      className={styles.scaleSelect}
                      value={exportScale}
                      onChange={(e) => setExportScale(Number(e.target.value))}
                    >
                      {scaleOptions.map((s) => (
                        <option key={s} value={s}>×{s}（{size * s}px）</option>
                      ))}
                    </select>
                    <button type="button" className={styles.btnGold} onClick={handleDownloadScaled}>
                      拡大して保存
                    </button>
                  </div>
                </div>
                <button type="button" className={styles.linkBtn} onClick={handleReset}>
                  別の写真を選び直す
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
