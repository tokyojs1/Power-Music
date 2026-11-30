// Copyright (c) 2026 Power Development
export class usererror extends Error {}
export function publicerror(error) {
  if (error instanceof usererror) return error.message;
  const messages = {
    NO_NODES: 'لا يوجد خادم Lavalink خارجي متاح. تحقّق من بيانات السيرفر وحالته.',
    NODE_UNAVAILABLE: 'سيرفر Lavalink غير متاح حاليًا. تحقّق من بياناته وحالته.',
    CONNECT_FAILED: 'تعذّر الاتصال بسيرفر Lavalink. تحقّق من العنوان والمنفذ وكلمة المرور وإعداد TLS.',
    AUTHENTICATION: 'رفض سيرفر Lavalink المصادقة. تحقّق من كلمة المرور.',
    REST_CONNECTION: 'تعذّر الوصول إلى سيرفر Lavalink. تحقّق من العنوان والمنفذ وTLS.',
    REST_TIMEOUT: 'انتهت مهلة استجابة سيرفر Lavalink.',
    VOICE_TIMEOUT: 'انتهت مهلة الاتصال الصوتي. تحقّق من صلاحيات الاتصال والتحدث.',
    EMPTY_QUEUE: 'قائمة الانتظار فارغة.',
    NOT_SEEKABLE: 'هذا المقطع لا يدعم تغيير موضع التشغيل.',
    UNSUPPORTED_SOURCE: 'خادم الموسيقى لا يدعم مصدر بحث يوتيوب المطلوب.',
    UNSUPPORTED_FILTER: 'هذا المؤثر غير متاح على خادم الموسيقى.',
    QUEUE_FULL: 'قائمة الانتظار ممتلئة.',
  };
  return messages[error?.code] ?? 'تعذّر تنفيذ العملية. تحقّق من خادم الموسيقى وحاول مجددًا.';
}
// Developed by Power Development
export function logerror(logger, error, operation, guildid) {
  logger.error({ operation, guildid, code: error?.code ?? error?.name ?? 'UNKNOWN' }, 'Operation failed');
}
