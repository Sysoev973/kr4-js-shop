// Данные учебного магазина (КР №4, ПЗ №15–16).
// Каталог сборников: массив объектов со строками, числами,
// логическими значениями и вложенными массивами.
//
// Поля товара:
//   id              — числовой идентификатор;
//   title           — название сборника;
//   category        — раздел/подраздел (slug, как в ссылках каталога);
//   price           — цена в рублях до скидки;
//   discountPercent — скидка в процентах (0 — без скидки);
//   rating          — рейтинг от 0 до 5;
//   isAvailable     — доступен ли к заказу;
//   sources         — массив источников сборника;
//   image           — базовое имя обложки без пути и размера
//                     (файлы: images/<image>-400.jpg, -800.jpg, .webp, .avif);
//   badge           — 'Хит' | 'Новинка' | 'Скидка' | null.
const products = [
  {
    id: 1,
    title: 'AI Engineering: базовый сборник',
    category: 'engineering/ai-engineering',
    price: 1490,
    discountPercent: 10,
    rating: 4.8,
    isAvailable: true,
    sources: [
      'microsoft/AI-For-Beginners',
      'Russell, Norvig «AI: A Modern Approach»',
      'Goodfellow et al. «Deep Learning»',
      'Burkov «The Hundred-Page Machine Learning Book»'
    ],
    image: 'ai-engineering',
    badge: 'Хит'
  },
  {
    id: 2,
    title: 'Web Development: полный сборник',
    category: 'engineering/web-development',
    price: 1390,
    discountPercent: 0,
    rating: 4.7,
    isAvailable: true,
    sources: [
      'microsoft/Web-Dev-For-Beginners',
      'MDN Web Docs',
      'Haverbeke «Eloquent JavaScript»'
    ],
    image: 'web-development',
    badge: 'Новинка'
  },
  {
    id: 3,
    title: 'Системный дизайн: сборник архитектора',
    category: 'engineering/system-design',
    price: 1590,
    discountPercent: 0,
    rating: 4.9,
    isAvailable: true,
    sources: [
      'donnemartin/system-design-primer',
      'Kleppmann «Designing Data-Intensive Applications»',
      'ByteByteGo'
    ],
    image: 'system-design',
    badge: null
  },
  {
    id: 4,
    title: 'Generative AI: сборник',
    category: 'engineering/ai-engineering',
    price: 1690,
    discountPercent: 15,
    rating: 4.7,
    isAvailable: true,
    sources: [
      'microsoft/generative-ai-for-beginners',
      'Lilian Weng «LLM Powered Autonomous Agents»',
      'Prompt Engineering Guide'
    ],
    image: 'generative-ai',
    badge: 'Скидка'
  },
  {
    id: 5,
    title: 'ML Engineering: практический сборник',
    category: 'engineering/ml-engineering',
    price: 1790,
    discountPercent: 0,
    rating: 4.6,
    isAvailable: true,
    sources: [
      'microsoft/ML-For-Beginners',
      'Géron «Hands-On Machine Learning»',
      'Made With ML'
    ],
    image: 'ml-engineering',
    badge: 'Новинка'
  },
  {
    id: 6,
    title: 'Data Science: стартовый сборник',
    category: 'data/data-science',
    price: 1290,
    discountPercent: 0,
    rating: 4.5,
    isAvailable: true,
    sources: [
      'microsoft/Data-Science-For-Beginners',
      'VanderPlas «Python Data Science Handbook»',
      'Kaggle Learn'
    ],
    image: 'data-science',
    badge: null
  },
  {
    id: 7,
    title: 'Кибербезопасность: базовый сборник',
    category: 'engineering/security',
    price: 1450,
    discountPercent: 0,
    rating: 4.4,
    isAvailable: true,
    sources: [
      'microsoft/Security-101',
      'OWASP Top 10',
      '«The Web Application Hacker\'s Handbook»'
    ],
    image: 'cybersecurity',
    badge: null
  },
  {
    id: 8,
    title: 'IoT Engineering: практический сборник',
    category: 'engineering/iot',
    price: 1190,
    discountPercent: 0,
    rating: 4.3,
    isAvailable: true,
    sources: [
      'microsoft/IoT-For-Beginners',
      '«Designing Connected Products»',
      'Azure IoT documentation'
    ],
    image: 'iot-engineering',
    badge: null
  }
];

// Одиночный объект сборника для учебного блока ПЗ №15
// (используется в js/main.js: вывод в консоль и блок .js-message).
const product = products[0];
