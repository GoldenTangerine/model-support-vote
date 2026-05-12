import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Filter,
  Info,
  Medal,
  MessageSquare,
  Search,
  Trophy,
  Users,
  Vote,
  X,
} from 'lucide-react'
import './App.css'

type SupportedModel = {
  id: string
  name: string
  provider: string
  barColor: string
}

type VoteRecord = {
  userId: string
  modelId: string
  comment: string
  updatedAt: Date
  changesToday: number
}

type LeaderboardModel = SupportedModel & {
  count: number
  percentage: string
  comments: Array<{
    userId: string
    text: string
    time: Date
  }>
}

const SUPPORTED_MODELS: SupportedModel[] = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', barColor: '#10b981' },
  { id: 'o1-preview', name: 'OpenAI o1', provider: 'OpenAI', barColor: '#059669' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', barColor: '#34d399' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', barColor: '#f59e0b' },
  { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic', barColor: '#d97706' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic', barColor: '#fbbf24' },
  { id: 'gemini-1-5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', barColor: '#3b82f6' },
  { id: 'gemini-1-5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', barColor: '#60a5fa' },
  { id: 'deepseek-v3', name: 'DeepSeek V3', provider: 'DeepSeek', barColor: '#a855f7' },
  { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek', barColor: '#8b5cf6' },
  { id: 'llama-3-1-405b', name: 'Llama 3.1 405B', provider: 'Meta', barColor: '#0ea5e9' },
  { id: 'llama-3-1-70b', name: 'Llama 3.1 70B', provider: 'Meta', barColor: '#38bdf8' },
  { id: 'qwen-max', name: 'Qwen-Max', provider: 'Alibaba', barColor: '#6366f1' },
  { id: 'qwen-plus', name: 'Qwen-Plus', provider: 'Alibaba', barColor: '#818cf8' },
  { id: 'mistral-large-2', name: 'Mistral Large 2', provider: 'Mistral', barColor: '#f43f5e' },
  { id: 'mixtral-8x22b', name: 'Mixtral 8x22B', provider: 'Mistral', barColor: '#fb7185' },
  { id: 'grok-2', name: 'Grok-2', provider: 'xAI', barColor: '#1e293b' },
  { id: 'grok-2-mini', name: 'Grok-2 Mini', provider: 'xAI', barColor: '#475569' },
  { id: 'yi-lightning', name: 'Yi-Lightning', provider: '01.AI', barColor: '#ec4899' },
  { id: 'internlm-2-5', name: 'InternLM 2.5', provider: 'SenseTime', barColor: '#14b8a6' },
  { id: 'glm-4', name: 'GLM-4', provider: 'Zhipu AI', barColor: '#ef4444' },
  { id: 'doubao-pro', name: 'Doubao Pro', provider: 'ByteDance', barColor: '#4f46e5' },
]

const MOCK_USER_ID = 'local-user'

const INITIAL_VOTES: VoteRecord[] = [
  {
    userId: 'user-9ad314',
    modelId: 'claude-3-5-sonnet',
    comment: '代码理解和长文改写稳定，适合日常生产力场景。',
    updatedAt: new Date(Date.now() - 18 * 60 * 1000),
    changesToday: 1,
  },
  {
    userId: 'user-8be240',
    modelId: 'gpt-4o',
    comment: '多模态响应快，综合能力均衡。',
    updatedAt: new Date(Date.now() - 52 * 60 * 1000),
    changesToday: 1,
  },
  {
    userId: 'user-72cc18',
    modelId: 'deepseek-r1',
    comment: '推理过程清楚，复杂问题拆解表现不错。',
    updatedAt: new Date(Date.now() - 110 * 60 * 1000),
    changesToday: 1,
  },
  {
    userId: 'user-6fb912',
    modelId: 'gemini-1-5-pro',
    comment: '长上下文和资料整理体验很好。',
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    changesToday: 1,
  },
  {
    userId: 'user-513ab6',
    modelId: 'qwen-max',
    comment: '中文语境自然，落地项目解释比较顺。',
    updatedAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
    changesToday: 1,
  },
  {
    userId: MOCK_USER_ID,
    modelId: 'gpt-4o',
    comment: '先用本地示例票模拟我的选择。',
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    changesToday: 1,
  },
]

function App() {
  const [activeTab, setActiveTab] = useState<'rank' | 'vote'>('rank')
  const [currentPage, setCurrentPage] = useState<'list' | 'details'>('list')
  const [viewingModel, setViewingModel] = useState<LeaderboardModel | null>(null)
  const [allVotes, setAllVotes] = useState<VoteRecord[]>(INITIAL_VOTES)
  const [selectedModel, setSelectedModel] = useState<SupportedModel | null>(null)
  const [comment, setComment] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterProvider, setFilterProvider] = useState('All')
  const [showConfirm, setShowConfirm] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const myVote = useMemo(
    () => allVotes.find((vote) => vote.userId === MOCK_USER_ID) ?? null,
    [allVotes],
  )

  const voteStats = useMemo(() => {
    if (!myVote) return { remaining: 2, nextAvailable: null as Date | null }

    const resetTime = new Date(myVote.updatedAt.getTime() + 24 * 60 * 60 * 1000)
    const isExpired = currentTime >= resetTime

    if (isExpired) return { remaining: 2, nextAvailable: null as Date | null }

    return {
      remaining: Math.max(0, 2 - myVote.changesToday),
      nextAvailable: resetTime,
    }
  }, [myVote, currentTime])

  const leaderboard = useMemo(() => {
    const counts = SUPPORTED_MODELS.reduce<Record<string, LeaderboardModel>>((result, model) => {
      result[model.id] = { ...model, count: 0, comments: [], percentage: '0.0' }
      return result
    }, {})

    allVotes.forEach((vote) => {
      const model = counts[vote.modelId]
      if (!model) return

      model.count += 1
      if (vote.comment) {
        model.comments.push({
          userId: vote.userId,
          text: vote.comment,
          time: vote.updatedAt,
        })
      }
    })

    const total = allVotes.length

    return Object.values(counts)
      .map((model) => ({
        ...model,
        percentage: total > 0 ? ((model.count / total) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.count - a.count)
  }, [allVotes])

  const filteredModels = useMemo(() => {
    return SUPPORTED_MODELS.filter((model) => {
      const keyword = searchTerm.trim().toLowerCase()
      const matchesSearch =
        model.name.toLowerCase().includes(keyword) ||
        model.provider.toLowerCase().includes(keyword)
      const matchesFilter = filterProvider === 'All' || model.provider === filterProvider
      return matchesSearch && matchesFilter
    })
  }, [searchTerm, filterProvider])

  const providers = useMemo(() => {
    return ['All', ...new Set(SUPPORTED_MODELS.map((model) => model.provider))]
  }, [])

  const handleVote = () => {
    if (!selectedModel || voteStats.remaining <= 0) return

    const lastUpdate = myVote?.updatedAt ?? new Date(0)
    const now = new Date()
    const isNewDay = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60) >= 24
    const changesToday = isNewDay ? 1 : (myVote?.changesToday ?? 0) + 1
    const nextVote: VoteRecord = {
      userId: MOCK_USER_ID,
      modelId: selectedModel.id,
      comment: comment.trim(),
      updatedAt: now,
      changesToday,
    }

    setAllVotes((votes) => [
      ...votes.filter((vote) => vote.userId !== MOCK_USER_ID),
      nextVote,
    ])
    setShowConfirm(false)
    setComment('')
    setSelectedModel(null)
    setActiveTab('rank')
    setCurrentPage('list')
  }

  const formatCountdown = (date: Date | null) => {
    if (!date) return ''

    const diff = date.getTime() - currentTime.getTime()
    if (diff <= 0) return '已重置'

    const hours = Math.floor(diff / 3_600_000)
    const minutes = Math.floor((diff % 3_600_000) / 60_000)
    const seconds = Math.floor((diff % 60_000) / 1000)

    return `${hours}h ${minutes}m ${seconds}s`
  }

  const handleSelectModel = (model: SupportedModel) => {
    setSelectedModel(model)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openModelDetails = (model: LeaderboardModel) => {
    setViewingModel(model)
    setCurrentPage('details')
  }

  const renderDetails = () => {
    if (!viewingModel) return null

    return (
      <div className="page-enter">
        <button
          className="back-button"
          onClick={() => {
            setCurrentPage('list')
            setViewingModel(null)
          }}
          type="button"
        >
          <span>
            <ArrowLeft size={18} />
          </span>
          返回榜单
        </button>

        <section className="detail-card">
          <div className="detail-header">
            <div>
              <div className="detail-title-row">
                <h2>{viewingModel.name}</h2>
                <span>{viewingModel.provider}</span>
              </div>
              <p>社区综合评价与实时热度反馈</p>
            </div>

            <div className="support-card">
              <p>当前全站支持率</p>
              <strong>{viewingModel.percentage}%</strong>
              <span>{viewingModel.count} 票</span>
            </div>
          </div>

          <div className="comments-block">
            <h3>
              <MessageSquare size={20} />
              用户评论 ({viewingModel.comments.length})
            </h3>

            <div className="comments-list">
              {viewingModel.comments.length === 0 ? (
                <div className="empty-comments">暂无深度评价</div>
              ) : (
                [...viewingModel.comments]
                  .sort((a, b) => b.time.getTime() - a.time.getTime())
                  .map((item) => (
                    <article className="comment-card" key={`${item.userId}-${item.time.getTime()}`}>
                      <div className="comment-user">
                        <div>{item.userId.substring(0, 1).toUpperCase()}</div>
                        <span>
                          <strong>用户 {item.userId.substring(0, 8)}</strong>
                          <small>{item.time.toLocaleString()}</small>
                        </span>
                      </div>
                      <p>“{item.text}”</p>
                    </article>
                  ))
              )}
            </div>
          </div>
        </section>

        <button
          className="support-button"
          onClick={() => {
            setSelectedModel(viewingModel)
            setActiveTab('vote')
            setCurrentPage('list')
            setViewingModel(null)
          }}
          type="button"
        >
          我也想支持 {viewingModel.name}
        </button>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <button
            className="brand-button"
            onClick={() => {
              setCurrentPage('list')
              setActiveTab('rank')
            }}
            type="button"
          >
            <span className="brand-icon">
              <Trophy size={24} />
            </span>
            <span>L-STATION RANK</span>
          </button>

          <nav className="tab-nav" aria-label="主导航">
            {[
              { key: 'rank', label: '排行榜' },
              { key: 'vote', label: '投票中心' },
            ].map((tab) => (
              <button
                className={activeTab === tab.key ? 'active' : ''}
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as 'rank' | 'vote')
                  setCurrentPage('list')
                }}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {currentPage === 'details' ? (
          renderDetails()
        ) : (
          <>
            {activeTab === 'rank' && (
              <div className="page-enter stack">
                <section className="summary-grid">
                  <div className={`quota-card quota-${voteStats.remaining}`}>
                    <Clock className="quota-watermark" size={120} />
                    <div className="quota-label">
                      <span>
                        <Clock size={20} />
                      </span>
                      <p>今日剩余变更次数</p>
                    </div>
                    <div className="quota-content">
                      <strong>{voteStats.remaining} / 2</strong>
                      {voteStats.nextAvailable && (
                        <div>
                          <p>距离重置</p>
                          <span>{formatCountdown(voteStats.nextAvailable)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rules-card">
                    <h4>
                      <CheckCircle2 size={16} />
                      L-Station 公约
                    </h4>
                    <p>
                      <span />
                      每人每日仅限 2 次变更
                    </p>
                    <p>
                      <span />
                      支持理由全站公开，严禁灌水
                    </p>
                  </div>
                </section>

                <section className="leaderboard-card">
                  <div className="section-header">
                    <div>
                      <p>社区实时数据</p>
                      <h2>全站热度榜单</h2>
                    </div>
                    <div className="total-votes">
                      <strong>{allVotes.length}</strong>
                      <span>总投票人次</span>
                    </div>
                  </div>

                  <div className="leaderboard-list">
                    {leaderboard.map((model, index) => (
                      <button
                        className="leaderboard-item"
                        key={model.id}
                        onClick={() => openModelDetails(model)}
                        type="button"
                      >
                        <span className={`rank-badge rank-${index + 1}`}>
                          {index === 0 && <Trophy size={24} />}
                          {(index === 1 || index === 2) && <Medal size={24} />}
                          {index > 2 && index + 1}
                        </span>

                        <span className="rank-main">
                          <span className="rank-title-row">
                            <span>
                              <strong>{model.name}</strong>
                              <small>{model.provider}</small>
                            </span>
                            <span className="rank-score">
                              <strong>{model.percentage}%</strong>
                              <small>{model.count} 票</small>
                            </span>
                          </span>
                          <span className="bar-track">
                            <span
                              className="bar-fill"
                              style={{
                                width: `${model.percentage}%`,
                                backgroundColor: model.barColor,
                              }}
                            />
                          </span>
                        </span>

                        <ChevronRight className="item-arrow" size={20} />
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'vote' && (
              <div className="page-enter stack">
                <section className="vote-card">
                  <div className="vote-header">
                    <div>
                      <h3>提交你的支持</h3>
                      <p>请详细说明你推荐该模型的理由</p>
                    </div>
                    <div className={`quota-pill quota-${voteStats.remaining}`}>
                      <span>
                        <Clock size={14} />
                        剩余次数: {voteStats.remaining}
                      </span>
                      {voteStats.nextAvailable && (
                        <small>重置倒计时: {formatCountdown(voteStats.nextAvailable)}</small>
                      )}
                    </div>
                  </div>

                  {selectedModel ? (
                    <div className="selected-layout">
                      <div className="selected-main">
                        <div className="selected-model">
                          <div>
                            <p>已选择模型</p>
                            <strong>{selectedModel.name}</strong>
                          </div>
                          <button onClick={() => setSelectedModel(null)} type="button" aria-label="取消选择">
                            <X size={18} />
                          </button>
                        </div>

                        <label className="comment-field">
                          <MessageSquare size={18} />
                          <textarea
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="说说你为什么选它？例如逻辑推导、长文本处理、代码能力"
                          />
                        </label>
                      </div>

                      <div className="submit-panel">
                        <button
                          disabled={!comment.trim() || voteStats.remaining <= 0}
                          onClick={() => setShowConfirm(true)}
                          type="button"
                        >
                          <Vote size={22} />
                          确认提交
                        </button>
                        {voteStats.remaining <= 0 && <p>变更次数已耗尽</p>}
                      </div>
                    </div>
                  ) : (
                    <div className="empty-selection">
                      <span>
                        <Vote size={32} />
                      </span>
                      <p>请在下方列表中选择一个模型开始</p>
                    </div>
                  )}
                </section>

                <section className="model-picker">
                  <div className="picker-tools">
                    <label className="search-field">
                      <Search size={18} />
                      <input
                        type="text"
                        placeholder="搜索模型或厂商..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                      />
                    </label>

                    <div className="provider-tabs" aria-label="厂商筛选">
                      <Filter size={16} />
                      {providers.map((provider) => (
                        <button
                          className={filterProvider === provider ? 'active' : ''}
                          key={provider}
                          onClick={() => setFilterProvider(provider)}
                          type="button"
                        >
                          {provider === 'All' ? '全部厂商' : provider}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="model-grid">
                    {filteredModels.map((model) => (
                      <button
                        className={selectedModel?.id === model.id ? 'active' : ''}
                        key={model.id}
                        onClick={() => handleSelectModel(model)}
                        type="button"
                      >
                        <span>{model.provider}</span>
                        <strong>{model.name}</strong>
                        {selectedModel?.id === model.id && <CheckCircle2 size={14} />}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </main>

      {showConfirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="confirm-modal">
            <div className="confirm-icon">
              <Info size={48} />
            </div>

            <h3 id="confirm-title">确认你的选择？</h3>
            <p>本次操作将消耗 1 次每日变更机会</p>

            <div className="confirm-summary">
              <div>
                <span>目标模型</span>
                <strong>{selectedModel?.name}</strong>
              </div>
              <div>
                <span>你的评价</span>
                <p>“{comment.trim()}”</p>
              </div>
            </div>

            <div className="confirm-actions">
              <button onClick={() => setShowConfirm(false)} type="button">
                再想想
              </button>
              <button onClick={handleVote} type="button">
                立即投票
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="site-footer">
        <p>L-STATION COMMUNITY</p>
        <span>基于社区共识的模型评价平台</span>
      </footer>

      <div className="toast-hint" aria-live="polite">
        <AlertCircle size={16} />
        <span>当前为静态交互样式，后续接入后端接口。</span>
        <Users size={16} />
      </div>
    </div>
  )
}

export default App
