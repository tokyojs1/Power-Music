import { usererror } from '../../utils/errors.js';
// Copyright (c) 2026 Power Development
export default [
  { name: 'help', description: 'عرض طريقة استخدام البوت.', usage: '[command]', maxargs: 1, execute(context) {
    const requested = context.args[0]?.toLowerCase();
    if (requested) {
      const command = context.app.commands.registry.get(requested);
      if (command) return `**${context.settings.prefix}${command.name}**\n${command.description}`;
      const action = context.app.commands.actions.get(requested);
      if (action) return `${action.description} استخدم الزر المخصص داخل اللوحة.`;
      throw new usererror('هذا الأمر غير موجود.');
    }
    return `ادخل رومًا صوتيًا واكتب **${context.settings.prefix}join** أو **${context.settings.prefix}panel**.\nستجد لوحة بسيطة في شات الروم: إضافة مقطع، إيقاف مؤقت، تخطي، إيقاف، القائمة والصوت.\nيستطيع أعضاء الروم نفسه التحكم دون رتبة خاصة.\n**${context.settings.prefix}ping** لعرض سرعة الاستجابة.`;
  } },
  { name: 'ping', description: 'عرض سرعة استجابة البوت.', maxargs: 0, execute: context => `الاستجابة: ${Math.max(0, Math.round(context.app.client.ws.ping))} ms.` },
];
