// Настройки сайта. Меняются здесь, код трогать не нужно.
window.TSK = {
  // Supabase → Project Settings → API: Project URL и anon public key
  SUPABASE_URL: 'https://ueewojpqdnrpizpjxgef.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_Oh4_AnKSdcnL2ISHw9j1rg_MK-Qw1DP',
  // WhatsApp для заказов (только цифры)
  WA: '77758248979',
  // Тарифы. Цены — предложение, утверждает Арсен.
  PLANS: [
    { months: 1, price: 1990, kk: '1 ай', ru: '1 месяц' },
    { months: 6, price: 7990, kk: '6 ай', ru: '6 месяцев', hit: true },
    { months: 12, price: 11990, kk: '12 ай', ru: '12 месяцев' }
  ],
  TRIAL_DAYS: 3,
  // Реквизиты продавца для оферты (вписывает Арсен)
  SELLER: { name: 'ИП ________________', iin: '____________', city: 'Орал', email: '' }
};
