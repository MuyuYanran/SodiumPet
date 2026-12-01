/** 共享类型：主进程与渲染层都可能用到 */

export type AvatarType = 'live2d' | 'sprite' | 'static'

export interface AvatarSpec {
  /** live2d: .model3.json；sprite: atlas.json；static: png */
  type: AvatarType
  entry: string
  /** 相对窗口高度的缩放系数，1 = 撑满高度 */
  scale?: number
  /** 竖直偏移（0~1，相对窗口高度，正数向下） */
  offsetY?: number
  /**
   * 模型校准值（Live2D 用）。
   * Cubism 的画布尺寸常常和角色实际占位差很远，所以第一次导入时量一组基准值，
   * 之后按窗口高度等比缩放即可。
   */
  calibration?: {
    /** 基准窗口高度下使用的绝对缩放 */
    scale: number
    /** 角色水平中心，模型本地坐标 */
    centerX: number
    /** 角色脚底，模型本地坐标 */
    bottom: number
    /** 量这组值时窗口的 CSS 高度 */
    refHeight: number
  }
}

export interface SpriteState {
  image: string
  frames: number
  fps: number
  loop?: boolean
}

/** 皮肤清单：Live2D 与 Q 版序列帧共用同一份结构 */
export interface SkinManifest {
  id: string
  name: string
  version: string
  author?: string
  /** chemistry=化学化拟人（小钠等预设）；normal=普通桌宠（导入角色） */
  flavor?: string
  avatar: AvatarSpec
  /** 逻辑动作名 -> 模型内动作组名 */
  motions?: Record<string, string>
  /** 逻辑表情名 -> 模型内表情名（null 表示无表情，回到默认） */
  expressions?: Record<string, string | null>
  /** Cubism 口型参数组名（预留实时字幕/语音同步） */
  lipsync?: string
  /** Q 版序列帧的状态表 */
  states?: Record<string, SpriteState>
  /** 气泡锚点（0~1） */
  bubble?: { x: number; y: number }
}

export interface AvatarCapabilities {
  expressions: string[]
  motions: string[]
  lipsync: boolean
  hitTest: boolean
}
