const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 成就列表导入
rep(
  "import { elementOf } from '../../../shared/elements'",
  "import { elementOf } from '../../../shared/elements'\nimport { ACHIEVEMENTS } from '../../../shared/achievements'"
)

// 生日状态
rep(
  "  const [jobMult, setJobMult] = useState(1)",
  "  const [jobMult, setJobMult] = useState(1)\n  const [birthdayDraft, setBirthdayDraft] = useState('')"
)

// 面板页：成就区（放在进行中任务之后）
rep(
  `            {job && (
              <div className="job">
                <div className="job-top">
                  <span>打工中 · {job.name}</span>`,
  `            <div className="section-title">
              成就（{Object.keys(state.achievements ?? {}).length}/{ACHIEVEMENTS.length}）
            </div>
            <div className="ach-grid">
              {ACHIEVEMENTS.map((a) => {
                const t = state.achievements?.[a.id]
                return (
                  <div className={'ach' + (t ? ' on' : '')} key={a.id}>
                    <div className="ach-icon">{t ? a.icon : '🔒'}</div>
                    <div className="ach-main">
                      <div className="ach-title">{a.title}</div>
                      <div className="ach-desc">{a.desc}</div>
                    </div>
                    <div className="ach-time">
                      {t ? new Date(t).toLocaleDateString('zh-CN') : ''}
                    </div>
                  </div>
                )
              })}
            </div>

            {job && (
              <div className="job">
                <div className="job-top">
                  <span>打工中 · {job.name}</span>`
)

// 设置·存档分区：生日
rep(
  `                    <p className="tips">
                      新建时锁定人物立绘与文本风格；存档名与角色名都可以重命名。
                    </p>`,
  `                    <p className="tips">
                      新建时锁定人物立绘与文本风格；存档名与角色名都可以重命名。
                    </p>

                    <div className="section-title">主人生日</div>
                    <div className="new-profile">
                      <input
                        className="text-input"
                        placeholder="MM-DD，例如 08-15"
                        value={birthdayDraft || state.birthday || ''}
                        onChange={(e) => setBirthdayDraft(e.target.value)}
                      />
                      <button
                        className="mini"
                        onClick={() => {
                          void api()?.setBirthday(birthdayDraft || state.birthday || '').then((r) => {
                            if (r) setToast(r.message)
                            window.setTimeout(() => setToast(''), 1800)
                          })
                        }}
                      >
                        保存生日
                      </button>
                    </div>
                    <p className="tips">一个月只能改一次；生日当天她会给你庆祝。</p>`
)

fs.writeFileSync(p, c, 'utf8')
console.log('achievements + birthday UI patched')
