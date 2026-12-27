import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = getFirestore();
const cairo = (o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', ...o }).format(new Date());
const today = cairo({});
const hour = Number(cairo({ hour: '2-digit', hourCycle: 'h23' }));
const lines = [
  'صباح الخير ☀️ ابدأ يومك بإصحاح',
  'خمس دقايق مع الإنجيل هتفرق في يومك 📖',
  'الاستريك بتاعك مستنيك 🔥',
  'كلمة النهارده لسه ما قريتهاش ✨',
  'إنت قدها، كمّل الرحلة 💪',
];
const users = await db.collection('users').get();
let sent = 0;
for (const u of users.docs) {
  const { tokens = [], name = '' } = u.data();
  if (!tokens.length) continue;
  const board = (await db.doc(`board/${u.id}`).get()).data() || {};
  if (board.last === today || board.done >= 30) continue;
  const body = hour >= 22 ? 'اليوم هيضيع منك! اقرأ دلوقتي وحافظ على الاستريك ⏳' : lines[Math.floor(Math.random() * lines.length)];
  const res = await getMessaging().sendEachForMulticast({
    tokens,
    data: { title: name ? `يا ${name}` : 'تحدي ٣٠ يوم', body },
    webpush: { headers: { TTL: '14400', Urgency: 'high' } },
  });
  sent += res.successCount;
  const dead = tokens.filter((_, i) => res.responses[i].error?.code === 'messaging/registration-token-not-registered');
  if (dead.length) await u.ref.update({ tokens: FieldValue.arrayRemove(...dead) });
}
console.log('sent', sent);
