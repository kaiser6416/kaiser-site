import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Home() {
  return (
    <>
      <Head>
        <title>かいざー｜生成AI × 授業実践家</title>
        <meta name="description" content="AIと対話が、子どもの未来を開く。現役中学教員16年目・生成AI授業実践家かいざーの公式サイト。" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/icon.png" />
      </Head>

      <main>
        {/* HERO */}
        <section className={styles.hero}>
          <div className={styles.heroBg} />
          <div className={styles.heroInner}>
            <div className={styles.heroTop}>
              <div className={styles.avatarWrap}>
                <img src="/icon.png" alt="かいざー先生" className={styles.avatar} />
              </div>
              <div>
                <p className={styles.heroName}>かいざー</p>
                <p className={styles.heroRole}>生成AI × 授業実践家</p>
              </div>
            </div>

            <h1 className={styles.heroCatch}>
              AIと対話が、<br />
              <em className={styles.heroEm}>子どもの未来</em>を開く。
            </h1>
            <p className={styles.heroSub}>
              今日学校でやった実践を届けます。<br />
              現役中学教員16年目 / 生成AI研究指定校
            </p>

            <div className={styles.heroTags}>
              {['探究学習 × AI','特別支援 × AI','授業デザイン','現役教員16年目'].map(t => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>

            <div className={styles.heroBtns}>
              <a href="https://note.com/kaiser_official" target="_blank" rel="noopener noreferrer" className={styles.btnGold}>
                <span>✏</span> noteを読む
              </a>
              <a href="https://lin.ee/YvqArej" target="_blank" rel="noopener noreferrer" className={styles.btnLine}>
                <span>LINE</span> 登録する
              </a>
              <a href="https://www.instagram.com/kaiser_teacher/" target="_blank" rel="noopener noreferrer" className={styles.btnGhost}>
                <span>◎</span> Instagram
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionLabel}>ABOUT</span>
              <h2 className={styles.sectionTitle}>かいざーとは</h2>
            </div>
            <div className={styles.aboutGrid}>
              <div className={styles.aboutPhoto}>
                <img src="/classroom.jpg" alt="授業中のかいざー先生" />
                <span className={styles.photoLabel}>現場実践</span>
              </div>
              <div className={styles.aboutCard}>
                <p className={styles.aboutText}>
                  現役中学校教員16年目。生成AIを活用した授業研究・実践を日々の教室から発信しています。
                </p>
                <p className={styles.aboutText}>
                  「大学の先生が語る理論」ではなく、「今日の6時間目でやってきたこと」を届けます。現場で試して、現場から提案する。それが自分のスタンスです。
                </p>
                <ul className={styles.aboutList}>
                  {[
                    '生成AI活用の研究指定校で実践・発信',
                    '探究学習 × AIで深い学びをデザイン',
                    '特別支援学級でのAI活用を実践中',
                    '教員向けAIプロンプト集を無料公開中',
                  ].map(item => (
                    <li key={item} className={styles.aboutItem}>
                      <span className={styles.checkIcon}>✓</span>{item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ACTIVITY */}
        <section className={styles.sectionDark}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionLabelLight}>ACTIVITY</span>
              <h2 className={styles.sectionTitleLight}>活動内容</h2>
            </div>
            <div className={styles.actGrid}>
              {[
                { icon: '🤖', title: '生成AI × 授業実践', desc: '探究学習・深い学びをAIで設計。毎日の教室から実践レポートを発信。' },
                { icon: '🤝', title: '特別支援 × AI', desc: '知的・情緒学級でのAI活用。子どもたちの可能性を広げる実践を探求。' },
                { icon: '✏️', title: 'note発信', desc: '授業実践・AI活用・教育論を現場目線で執筆。実用的な内容にこだわる。' },
                { icon: '📱', title: 'Instagram発信', desc: 'リール・投稿でAI活用の実践を短く・わかりやすく。@kaiser_teacher' },
              ].map(a => (
                <div key={a.title} className={styles.actCard}>
                  <div className={styles.actIcon}>{a.icon}</div>
                  <h3 className={styles.actTitle}>{a.title}</h3>
                  <p className={styles.actDesc}>{a.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* NOTE */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionLabel}>NOTE</span>
              <h2 className={styles.sectionTitle}>記事を読む</h2>
            </div>
            <div className={styles.noteBlock}>
              <p className={styles.noteDesc}>
                探究学習 × AI、特別支援 × AI、授業デザインなど、<br />
                現場の実践をnoteで発信しています。
              </p>
              <a href="https://note.com/kaiser_official" target="_blank" rel="noopener noreferrer" className={styles.noteCta}>
                noteで最新記事を読む →
              </a>
            </div>
          </div>
        </section>

        {/* INSTAGRAM */}
        <section className={styles.sectionGray}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionLabel}>INSTAGRAM</span>
              <h2 className={styles.sectionTitle}>@kaiser_teacher</h2>
            </div>
            <div className={styles.igWrap}>
              <blockquote
                className="instagram-media"
                data-instgrm-permalink="https://www.instagram.com/kaiser_teacher/"
                data-instgrm-version="14"
                style={{ width: '100%', margin: 0 }}
              />
              <script async src="//www.instagram.com/embed.js" />
            </div>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <a href="https://www.instagram.com/kaiser_teacher/" target="_blank" rel="noopener noreferrer" className={styles.igLink}>
                Instagramをフォローする →
              </a>
            </div>
          </div>
        </section>

        {/* LINE CTA */}
        <section className={styles.lineCta}>
          <div className={styles.container}>
            <div className={styles.lineCtaInner}>
              <span className={styles.lineGift}>🎁 無料プレゼント中</span>
              <h2 className={styles.lineTitle}>LINE公式に登録する</h2>
              <p className={styles.lineSub}>
                登録で<strong>教員向けAIプロンプト集</strong>をプレゼント。<br />
                現場で使えるものだけ厳選。登録者200名超。
              </p>
              <a href="https://lin.ee/YvqArej" target="_blank" rel="noopener noreferrer" className={styles.lineBtn}>
                友だち追加する
              </a>
            </div>
          </div>
        </section>

        <footer className={styles.footer}>
          <p className={styles.footerName}>かいざー｜生成AI × 授業実践家</p>
          <p className={styles.footerToolLink}>
            <Link href="/pixel-art">🐱 ねこドット絵メーカー（無料ツール）</Link>
          </p>
          <p className={styles.footerCopy}>© 2026 kaiser</p>
        </footer>
      </main>
    </>
  )
}
