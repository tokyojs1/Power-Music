import { ModalBuilder as modalbuilder, LabelBuilder as labelbuilder, TextInputBuilder as textinputbuilder, TextInputStyle as textinputstyle } from 'discord.js';
// Copyright (c) 2026 Power Development
export const forms = {
  play: { title: 'إضافة مقطع', fields: [['query', 'اسم المقطع أو رابط يوتيوب', 'أدخل الاسم أو الرابط', 500]] },
  volume: { title: 'مستوى الصوت', fields: [['value', 'مستوى الصوت (0–100)', 'مثال: 70', 3]] },
};
export function panelmodal(action, session, userid) {
  const form = forms[action];
  const stamp = Date.now().toString(36);
  const modal = new modalbuilder().setCustomId(`pm:${session.token}:form:${action}:${session.message.id}:${userid}:${stamp}`).setTitle(form.title);
  for (const [id, label, placeholder, max] of form.fields) modal.addLabelComponents(new labelbuilder().setLabel(label).setTextInputComponent(new textinputbuilder().setCustomId(id).setStyle(textinputstyle.Short).setPlaceholder(placeholder).setRequired(true).setMinLength(1).setMaxLength(max)));
  return modal;
}
