export const SITE = {
  name: '张然',
  teamName: '张然律师团队',
  brandLatin: 'ZHANG RAN LAW TEAM',
  homeHref: '/',
  role: '执业律师',
  firm: '北京尚公（合肥）律师事务所',
  email: 'zhangran@prolaw.top',
  github: 'https://github.com/prolawteam',
  siteUrl: 'https://prolaw.top',
  statement: '把复杂的法律问题，讲清楚、办扎实。',
  positioning: '专注合同争议、劳动用工与建设工程纠纷的实务派律师',
  homeDescription:
    '张然律师团队围绕合同商事、劳动用工、合规治理、非诉尽调与婚姻家事，分享法律实务文章与工具方法。',
  homeTitle: '张然律师团队｜专业法律服务与实务研究',
  disclaimer:
    '本站内容系张然律师个人法律实务经验与工具方法的记录与分享，不构成针对任何具体案件的法律意见。文中涉及的既往案例与办案数据仅为客观经历陈述，不构成对任何未来案件结果的承诺。如需法律帮助，请结合具体情况咨询执业律师。',
} as const;

export const CATEGORY_VOCABULARY = [
  '合同与公司商事',
  '劳动用工',
  '建设工程与房地产',
  '刑事与综合民商事',
  '数据合规与法律科技',
] as const;

export const HERO_TAGS = [
  '合肥市行政复议公议员',
  '连续五年年度公益律师',
] as const;

export const PRACTICE_AREAS = [
  {
    title: '合同商事组',
    description:
      '合同起草与审查、合同纠纷、公司商事争议与常年法律顾问，围绕交易安排提供争议预防与解决方案。',
  },
  {
    title: '劳动用工组',
    description:
      '劳动合同、解除与补偿、竞业限制、用工制度与劳动争议，兼顾企业管理需求与劳动者权益保护。',
  },
  {
    title: '合规治理组',
    description:
      '企业合规体系、数据与个人信息保护、AI 治理及内部风险控制，回应监管要求与具体经营场景。',
  },
  {
    title: '非诉尽调组',
    description:
      '法律尽职调查、专项风险评估、交易文件审查与非诉项目支持，梳理事实、风险与处理路径。',
  },
  {
    title: '婚姻家事组',
    description:
      '婚姻纠纷、财产分割、继承与家庭财富安排，注重争议处理与家庭资产秩序的协调。',
  },
] as const;

export const ARTICLE_GROUPS = [
  { id: 'contract-commercial', name: '合同商事组' },
  { id: 'labor-employment', name: '劳动用工组' },
  { id: 'compliance-governance', name: '合规治理组' },
  { id: 'non-litigation-due-diligence', name: '非诉尽调组' },
  { id: 'family-matrimonial', name: '婚姻家事组' },
] as const;

export type ArticleGroupId = (typeof ARTICLE_GROUPS)[number]['id'];

export function getArticleGroup(id: string) {
  return ARTICLE_GROUPS.find((group) => group.id === id) ?? ARTICLE_GROUPS[2];
}

export const SKILLS = [
  {
    title: '合同审查要点与标准化模板方法库',
    status: '陆续整理开源',
    description: '梳理常见合同条款的审查要点、风险层级与修订思路，逐步形成可复用的标准化模板参考。',
    linked: true,
  },
  {
    title: '劳动用工合规自查清单',
    status: '方法库建设中',
    description: '面向企业管理者与 HR，围绕入离职、合同签署与日常用工管理整理自查维度与合规提示。',
    linked: true,
  },
  {
    title: '建设工程纠纷办案要件整理',
    status: '陆续整理开源',
    description: '归纳建设工程履约与工程款争议中的核心事实、证据组织与法律要件分析框架。',
    linked: true,
  },
  {
    title: '诉讼费与利息计算参考工具',
    status: '整理中',
    description: '整理诉讼费用分段计算与资金占用利息的常用参考口径，供办案核对使用。',
    linked: false,
  },
] as const;

export const TIMELINE = [
  {
    label: '公益服务',
    title: '连续五年获评律所总所年度公益律师',
    detail: '',
  },
  {
    label: '2023',
    title: '当选合肥市行政复议公议员',
    detail: '',
    yearLabel: true,
  },
] as const;
