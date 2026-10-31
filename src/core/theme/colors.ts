export const colors = {
  paper: '#FBF7EF',
  paperDot: 'rgba(59, 58, 54, 0.10)',
  ink: '#3B3A36',
  inkSoft: 'rgba(59, 58, 54, 0.62)',
  card: '#FFFFFF',
  hairline: 'rgba(59, 58, 54, 0.10)',
  tape: 'rgba(255, 255, 255, 0.55)',
  done: '#2E9E4F',
  missed: '#E5484D',
  /** Kaçırılan görevin soluk kırmızı post-it'i ve kıvrık köşesi. */
  missedPaper: '#FFDCDC',
  missedFold: '#F3B3B3',
  postIt: {
    yellow: '#FFF3A3',
    pink: '#FFC8DD',
    blue: '#BDE0FE',
    green: '#C7F0BD',
    purple: '#E2CFFF',
  },
  /** Kıvrık köşenin gölgeli yüzü, post-it renginden bir ton koyu. */
  postItFold: {
    yellow: '#EBD96E',
    pink: '#EFA6C1',
    blue: '#93C4EE',
    green: '#A3DB96',
    purple: '#C8AEF2',
  },
} as const;

export const shadows = {
  card: '0px 6px 14px rgba(59, 58, 54, 0.14)',
  lifted: '0px 14px 24px rgba(59, 58, 54, 0.22)',
  soft: '0px 3px 8px rgba(59, 58, 54, 0.10)',
} as const;
