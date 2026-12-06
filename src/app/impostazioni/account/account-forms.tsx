"use client";

/**
 * Moduli dell'account.
 *
 * Ogni operazione chiede la password attuale, anche a sessione aperta: chi si
 * siede al computer di qualcun altro non deve poter cambiare l'email e
 * prendersi l'account.
 *
 * L'eliminazione ha il bordo rosso e chiede di scrivere una parola. Non e'
 * burocrazia: e' l'unico modo per distinguere una decisione da un clic sbagliato
 * su un'azione irreversibile.
 */

import { useActionState } from "react";
import {
  changeEmailAction,
  changePasswordAction,
  deleteAccountAction,
  type AccountState,
} from "@/lib/auth/account-actions";
import { deletePhrase } from "@/lib/auth/account";
import { Button, cx, display, Field, Input, Notice } from "@/components/ui";
import { useLocale } from "@/lib/i18n/client";
import { testi } from "@/lib/i18n/locale";

const TESTI = testi({
  it: {
    indirizzoEmail: "Indirizzo email",
    indirizzoEmailNota:
      "Serve per entrare e per recuperare la password. Cambiarlo richiede la password attuale.",
    nuovoIndirizzo: "Nuovo indirizzo",
    attuale: (indirizzo: string) => `attuale: ${indirizzo}`,
    passwordAttuale: "Password attuale",
    aggiorno: "Aggiorno…",
    cambiaIndirizzo: "Cambia indirizzo",
    password: "Password",
    passwordNota:
      "Cambiandola chiudiamo tutte le altre sessioni aperte: se sospetti un accesso altrui, è quello che serve.",
    nuovaPassword: "Nuova password",
    almenoDieci: "almeno 10 caratteri",
    ripetila: "Ripetila",
    cambiaPassword: "Cambia password",
    eliminaAccount: "Elimina l'account",
    eliminaNota: "Irreversibile. Profilo, badge, voti e notifiche vengono cancellati.",
    senzaPassword:
      "Il tuo account non ha una password: per sicurezza vale un accesso recente. Se sei entrato più di 10 minuti fa, esci e rientra con Discord o Google.",
    postPrima: "I tuoi post e commenti",
    restano: "restano",
    postDopo:
      ", senza più il collegamento al tuo nome: cancellarli spezzerebbe discussioni di altre persone, che non hanno chiesto di perderle.",
    conferma: "Conferma",
    scrivi: (parola: string) => `scrivi ${parola}`,
    elimino: "Elimino…",
    eliminaDefinitivamente: "Elimina definitivamente",
  },
  en: {
    indirizzoEmail: "Email address",
    indirizzoEmailNota:
      "Used to log in and to recover your password. Changing it requires your current password.",
    nuovoIndirizzo: "New address",
    attuale: (indirizzo: string) => `current: ${indirizzo}`,
    passwordAttuale: "Current password",
    aggiorno: "Updating…",
    cambiaIndirizzo: "Change address",
    password: "Password",
    passwordNota:
      "Changing it closes all your other open sessions: if you suspect someone else has access, that's exactly what you need.",
    nuovaPassword: "New password",
    almenoDieci: "at least 10 characters",
    ripetila: "Repeat it",
    cambiaPassword: "Change password",
    eliminaAccount: "Delete account",
    eliminaNota: "Irreversible. Your profile, badges, votes and notifications are deleted.",
    senzaPassword:
      "Your account has no password, so a recent sign-in counts instead. If you signed in more than 10 minutes ago, log out and back in with Discord or Google.",
    postPrima: "Your posts and comments",
    restano: "stay",
    postDopo:
      ", no longer linked to your name: deleting them would break other people's discussions, and they didn't ask to lose them.",
    conferma: "Confirm",
    scrivi: (parola: string) => `type ${parola}`,
    elimino: "Deleting…",
    eliminaDefinitivamente: "Delete permanently",
  },
  fr: {
    indirizzoEmail: "Adresse e-mail",
    indirizzoEmailNota:
      "Sert à te connecter et à récupérer ton mot de passe. La modifier demande ton mot de passe actuel.",
    nuovoIndirizzo: "Nouvelle adresse",
    attuale: (indirizzo: string) => `actuelle : ${indirizzo}`,
    passwordAttuale: "Mot de passe actuel",
    aggiorno: "Mise à jour…",
    cambiaIndirizzo: "Changer d'adresse",
    password: "Mot de passe",
    passwordNota:
      "Le modifier ferme toutes tes autres sessions ouvertes : si tu soupçonnes que quelqu'un d'autre y a accès, c'est exactement ce qu'il faut.",
    nuovaPassword: "Nouveau mot de passe",
    almenoDieci: "au moins 10 caractères",
    ripetila: "Répète-le",
    cambiaPassword: "Changer de mot de passe",
    eliminaAccount: "Supprimer le compte",
    eliminaNota: "Irréversible. Ton profil, tes badges, tes votes et tes notifications sont supprimés.",
    senzaPassword:
      "Ton compte n'a pas de mot de passe : une connexion récente compte à la place. Si tu t'es connecté il y a plus de 10 minutes, déconnecte-toi et reconnecte-toi avec Discord ou Google.",
    postPrima: "Tes messages et commentaires",
    restano: "restent",
    postDopo:
      ", sans lien avec ton nom : les supprimer casserait les discussions d'autres personnes, qui n'ont pas demandé à les perdre.",
    conferma: "Confirmer",
    scrivi: (parola: string) => `tape ${parola}`,
    elimino: "Suppression…",
    eliminaDefinitivamente: "Supprimer définitivement",
  },
  de: {
    indirizzoEmail: "E-Mail-Adresse",
    indirizzoEmailNota:
      "Dient zum Anmelden und zum Wiederherstellen deines Passworts. Zum Ändern brauchst du dein aktuelles Passwort.",
    nuovoIndirizzo: "Neue Adresse",
    attuale: (indirizzo: string) => `aktuell: ${indirizzo}`,
    passwordAttuale: "Aktuelles Passwort",
    aggiorno: "Wird aktualisiert…",
    cambiaIndirizzo: "Adresse ändern",
    password: "Passwort",
    passwordNota:
      "Beim Ändern beenden wir alle anderen offenen Sitzungen: Wenn du einen fremden Zugriff vermutest, ist genau das richtig.",
    nuovaPassword: "Neues Passwort",
    almenoDieci: "mindestens 10 Zeichen",
    ripetila: "Wiederholen",
    cambiaPassword: "Passwort ändern",
    eliminaAccount: "Konto löschen",
    eliminaNota: "Unwiderruflich. Profil, Abzeichen, Stimmen und Benachrichtigungen werden gelöscht.",
    senzaPassword:
      "Dein Konto hat kein Passwort, deshalb zählt eine kürzliche Anmeldung. Wenn du dich vor mehr als 10 Minuten angemeldet hast, melde dich ab und mit Discord oder Google wieder an.",
    postPrima: "Deine Beiträge und Kommentare",
    restano: "bleiben",
    postDopo:
      ", aber nicht mehr mit deinem Namen verknüpft: Sie zu löschen würde die Diskussionen anderer zerstören, die nicht darum gebeten haben, sie zu verlieren.",
    conferma: "Bestätigen",
    scrivi: (parola: string) => `gib ${parola} ein`,
    elimino: "Wird gelöscht…",
    eliminaDefinitivamente: "Endgültig löschen",
  },
  ja: {
    indirizzoEmail: "メールアドレス",
    indirizzoEmailNota: "ログインとパスワードの再設定に使います。変更には現在のパスワードが必要です。",
    nuovoIndirizzo: "新しいアドレス",
    attuale: (indirizzo: string) => `現在：${indirizzo}`,
    passwordAttuale: "現在のパスワード",
    aggiorno: "更新中…",
    cambiaIndirizzo: "アドレスを変更",
    password: "パスワード",
    passwordNota:
      "変更すると、ほかのすべてのセッションからログアウトします。第三者のアクセスが疑われる場合は、これが必要な対処です。",
    nuovaPassword: "新しいパスワード",
    almenoDieci: "10文字以上",
    ripetila: "もう一度入力",
    cambiaPassword: "パスワードを変更",
    eliminaAccount: "アカウントを削除",
    eliminaNota: "元に戻せません。プロフィール、バッジ、投票、通知が削除されます。",
    senzaPassword:
      "このアカウントにはパスワードがないため、最近のログインで本人確認をします。ログインから10分以上経っている場合は、一度ログアウトしてDiscordまたはGoogleでログインし直してください。",
    postPrima: "あなたの投稿とコメントは",
    restano: "残ります",
    postDopo:
      "が、あなたの名前とのつながりはなくなります。削除すると、失うことを望んでいないほかの人の議論まで壊れてしまうためです。",
    conferma: "確認",
    scrivi: (parola: string) => `「${parola}」と入力`,
    elimino: "削除中…",
    eliminaDefinitivamente: "完全に削除",
  },
  ko: {
    indirizzoEmail: "이메일 주소",
    indirizzoEmailNota: "로그인과 비밀번호 찾기에 사용됩니다. 변경하려면 현재 비밀번호가 필요합니다.",
    nuovoIndirizzo: "새 주소",
    attuale: (indirizzo: string) => `현재: ${indirizzo}`,
    passwordAttuale: "현재 비밀번호",
    aggiorno: "업데이트 중…",
    cambiaIndirizzo: "주소 변경",
    password: "비밀번호",
    passwordNota:
      "변경하면 다른 모든 세션이 종료됩니다. 다른 사람의 접속이 의심된다면 바로 이것이 필요합니다.",
    nuovaPassword: "새 비밀번호",
    almenoDieci: "최소 10자",
    ripetila: "다시 입력",
    cambiaPassword: "비밀번호 변경",
    eliminaAccount: "계정 삭제",
    eliminaNota: "되돌릴 수 없습니다. 프로필, 배지, 투표, 알림이 삭제됩니다.",
    senzaPassword:
      "계정에 비밀번호가 없어 최근 로그인으로 확인합니다. 로그인한 지 10분이 넘었다면 로그아웃한 뒤 Discord 또는 Google로 다시 로그인하세요.",
    postPrima: "내 게시글과 댓글은",
    restano: "남습니다",
    postDopo:
      ". 다만 내 이름과의 연결은 끊어집니다. 삭제하면 잃기를 원하지 않은 다른 사람들의 토론까지 깨지기 때문입니다.",
    conferma: "확인",
    scrivi: (parola: string) => `${parola} 입력`,
    elimino: "삭제 중…",
    eliminaDefinitivamente: "영구 삭제",
  },
  "zh-TW": {
    indirizzoEmail: "電子郵件地址",
    indirizzoEmailNota: "用於登入和找回密碼。變更時需要目前的密碼。",
    nuovoIndirizzo: "新地址",
    attuale: (indirizzo: string) => `目前：${indirizzo}`,
    passwordAttuale: "目前的密碼",
    aggiorno: "更新中…",
    cambiaIndirizzo: "變更地址",
    password: "密碼",
    passwordNota: "變更後會關閉你所有其他已開啟的工作階段：如果懷疑有他人存取，這正是你需要的。",
    nuovaPassword: "新密碼",
    almenoDieci: "至少10個字元",
    ripetila: "再輸入一次",
    cambiaPassword: "變更密碼",
    eliminaAccount: "刪除帳號",
    eliminaNota: "無法復原。個人檔案、徽章、投票和通知都會被刪除。",
    senzaPassword:
      "你的帳號沒有密碼，因此改以最近的登入來確認。如果你登入已超過10分鐘，請登出後再用 Discord 或 Google 重新登入。",
    postPrima: "你的貼文和留言",
    restano: "會保留",
    postDopo: "，但不再連結到你的名字：刪除它們會破壞其他人的討論，而他們並沒有要求失去這些內容。",
    conferma: "確認",
    scrivi: (parola: string) => `請輸入 ${parola}`,
    elimino: "刪除中…",
    eliminaDefinitivamente: "永久刪除",
  },
  es: {
    indirizzoEmail: "Correo electrónico",
    indirizzoEmailNota:
      "Sirve para iniciar sesión y recuperar tu contraseña. Para cambiarlo necesitas tu contraseña actual.",
    nuovoIndirizzo: "Nueva dirección",
    attuale: (indirizzo: string) => `actual: ${indirizzo}`,
    passwordAttuale: "Contraseña actual",
    aggiorno: "Actualizando…",
    cambiaIndirizzo: "Cambiar dirección",
    password: "Contraseña",
    passwordNota:
      "Al cambiarla cerramos todas tus otras sesiones abiertas: si sospechas que alguien más tiene acceso, es justo lo que necesitas.",
    nuovaPassword: "Nueva contraseña",
    almenoDieci: "al menos 10 caracteres",
    ripetila: "Repítela",
    cambiaPassword: "Cambiar contraseña",
    eliminaAccount: "Eliminar la cuenta",
    eliminaNota: "Irreversible. Se borran tu perfil, insignias, votos y notificaciones.",
    senzaPassword:
      "Tu cuenta no tiene contraseña, así que cuenta un inicio de sesión reciente. Si iniciaste sesión hace más de 10 minutos, cierra sesión y vuelve a entrar con Discord o Google.",
    postPrima: "Tus publicaciones y comentarios",
    restano: "se quedan",
    postDopo:
      ", ya sin vínculo con tu nombre: borrarlos rompería las conversaciones de otras personas, que no pidieron perderlas.",
    conferma: "Confirmar",
    scrivi: (parola: string) => `escribe ${parola}`,
    elimino: "Eliminando…",
    eliminaDefinitivamente: "Eliminar definitivamente",
  },
  pt: {
    indirizzoEmail: "Endereço de e-mail",
    indirizzoEmailNota:
      "Serve para entrar e recuperar sua senha. Para alterá-lo, é preciso a senha atual.",
    nuovoIndirizzo: "Novo endereço",
    attuale: (indirizzo: string) => `atual: ${indirizzo}`,
    passwordAttuale: "Senha atual",
    aggiorno: "Atualizando…",
    cambiaIndirizzo: "Alterar endereço",
    password: "Senha",
    passwordNota:
      "Ao alterá-la, encerramos todas as suas outras sessões abertas: se você suspeita que alguém mais tem acesso, é exatamente disso que precisa.",
    nuovaPassword: "Nova senha",
    almenoDieci: "pelo menos 10 caracteres",
    ripetila: "Repita a senha",
    cambiaPassword: "Alterar senha",
    eliminaAccount: "Excluir a conta",
    eliminaNota: "Irreversível. Seu perfil, insígnias, votos e notificações são apagados.",
    senzaPassword:
      "Sua conta não tem senha, então vale um login recente. Se você entrou há mais de 10 minutos, saia e entre de novo com Discord ou Google.",
    postPrima: "Seus posts e comentários",
    restano: "continuam",
    postDopo:
      ", sem o vínculo com seu nome: apagá-los quebraria as discussões de outras pessoas, que não pediram para perdê-las.",
    conferma: "Confirmar",
    scrivi: (parola: string) => `digite ${parola}`,
    elimino: "Excluindo…",
    eliminaDefinitivamente: "Excluir definitivamente",
  },
  ru: {
    indirizzoEmail: "Адрес эл. почты",
    indirizzoEmailNota:
      "Нужен для входа и восстановления пароля. Чтобы изменить его, нужен текущий пароль.",
    nuovoIndirizzo: "Новый адрес",
    attuale: (indirizzo: string) => `текущий: ${indirizzo}`,
    passwordAttuale: "Текущий пароль",
    aggiorno: "Обновление…",
    cambiaIndirizzo: "Изменить адрес",
    password: "Пароль",
    passwordNota:
      "При смене мы закрываем все остальные открытые сеансы: если подозреваешь, что доступ есть у кого-то ещё, это именно то, что нужно.",
    nuovaPassword: "Новый пароль",
    almenoDieci: "не меньше 10 символов",
    ripetila: "Повтори пароль",
    cambiaPassword: "Изменить пароль",
    eliminaAccount: "Удалить аккаунт",
    eliminaNota: "Необратимо. Профиль, значки, голоса и уведомления будут удалены.",
    senzaPassword:
      "У твоего аккаунта нет пароля, поэтому учитывается недавний вход. Если ты вошёл больше 10 минут назад, выйди и войди снова через Discord или Google.",
    postPrima: "Твои посты и комментарии",
    restano: "останутся",
    postDopo:
      ", но без привязки к твоему имени: их удаление сломало бы обсуждения других людей, которые не просили их терять.",
    conferma: "Подтверждение",
    scrivi: (parola: string) => `введи ${parola}`,
    elimino: "Удаление…",
    eliminaDefinitivamente: "Удалить навсегда",
  },
  id: {
    indirizzoEmail: "Alamat email",
    indirizzoEmailNota:
      "Dipakai untuk masuk dan memulihkan kata sandi. Untuk mengubahnya, perlu kata sandi saat ini.",
    nuovoIndirizzo: "Alamat baru",
    attuale: (indirizzo: string) => `saat ini: ${indirizzo}`,
    passwordAttuale: "Kata sandi saat ini",
    aggiorno: "Memperbarui…",
    cambiaIndirizzo: "Ubah alamat",
    password: "Kata sandi",
    passwordNota:
      "Mengubahnya akan menutup semua sesi lain yang terbuka: kalau kamu curiga ada orang lain yang punya akses, inilah yang kamu perlukan.",
    nuovaPassword: "Kata sandi baru",
    almenoDieci: "minimal 10 karakter",
    ripetila: "Ulangi",
    cambiaPassword: "Ubah kata sandi",
    eliminaAccount: "Hapus akun",
    eliminaNota: "Tidak bisa dibatalkan. Profil, lencana, vote, dan notifikasi akan dihapus.",
    senzaPassword:
      "Akunmu tidak punya kata sandi, jadi yang berlaku adalah login terbaru. Kalau kamu masuk lebih dari 10 menit lalu, keluar lalu masuk lagi dengan Discord atau Google.",
    postPrima: "Post dan komentarmu",
    restano: "tetap ada",
    postDopo:
      ", tapi tidak lagi terhubung dengan namamu: menghapusnya akan merusak diskusi orang lain, yang tidak meminta kehilangan semua itu.",
    conferma: "Konfirmasi",
    scrivi: (parola: string) => `ketik ${parola}`,
    elimino: "Menghapus…",
    eliminaDefinitivamente: "Hapus permanen",
  },
  th: {
    indirizzoEmail: "ที่อยู่อีเมล",
    indirizzoEmailNota: "ใช้สำหรับเข้าสู่ระบบและกู้คืนรหัสผ่าน ต้องใช้รหัสผ่านปัจจุบันเพื่อเปลี่ยน",
    nuovoIndirizzo: "ที่อยู่ใหม่",
    attuale: (indirizzo: string) => `ปัจจุบัน: ${indirizzo}`,
    passwordAttuale: "รหัสผ่านปัจจุบัน",
    aggiorno: "กำลังอัปเดต…",
    cambiaIndirizzo: "เปลี่ยนที่อยู่",
    password: "รหัสผ่าน",
    passwordNota:
      "เมื่อเปลี่ยนรหัสผ่าน เราจะปิดเซสชันอื่นที่เปิดอยู่ทั้งหมด ถ้าสงสัยว่ามีคนอื่นเข้าถึงบัญชี นี่คือสิ่งที่ต้องทำ",
    nuovaPassword: "รหัสผ่านใหม่",
    almenoDieci: "อย่างน้อย 10 ตัวอักษร",
    ripetila: "ป้อนอีกครั้ง",
    cambiaPassword: "เปลี่ยนรหัสผ่าน",
    eliminaAccount: "ลบบัญชี",
    eliminaNota: "ย้อนกลับไม่ได้ โปรไฟล์ เหรียญตรา โหวต และการแจ้งเตือนจะถูกลบ",
    senzaPassword:
      "บัญชีของคุณไม่มีรหัสผ่าน จึงใช้การเข้าสู่ระบบล่าสุดแทน ถ้าคุณเข้าสู่ระบบมานานกว่า 10 นาที ให้ออกจากระบบแล้วเข้าใหม่ด้วย Discord หรือ Google",
    postPrima: "โพสต์และความคิดเห็นของคุณ",
    restano: "จะยังอยู่",
    postDopo:
      " แต่จะไม่เชื่อมโยงกับชื่อของคุณอีก เพราะการลบจะทำให้การสนทนาของคนอื่นเสียหาย ซึ่งพวกเขาไม่ได้ขอให้เป็นแบบนั้น",
    conferma: "ยืนยัน",
    scrivi: (parola: string) => `พิมพ์ ${parola}`,
    elimino: "กำลังลบ…",
    eliminaDefinitivamente: "ลบถาวร",
  },
  "zh-CN": {
    indirizzoEmail: "电子邮箱地址",
    indirizzoEmailNota: "用于登录和找回密码。更改时需要当前密码。",
    nuovoIndirizzo: "新地址",
    attuale: (indirizzo: string) => `当前：${indirizzo}`,
    passwordAttuale: "当前密码",
    aggiorno: "更新中…",
    cambiaIndirizzo: "更改地址",
    password: "密码",
    passwordNota: "更改后会退出你所有其他已登录的会话：如果怀疑有他人访问，这正是你需要的。",
    nuovaPassword: "新密码",
    almenoDieci: "至少10个字符",
    ripetila: "再输入一次",
    cambiaPassword: "更改密码",
    eliminaAccount: "删除账号",
    eliminaNota: "无法恢复。个人资料、徽章、投票和通知都会被删除。",
    senzaPassword:
      "你的账号没有密码，因此改以最近的登录来确认。如果你登录已超过10分钟，请退出后再用 Discord 或 Google 重新登录。",
    postPrima: "你的帖子和评论",
    restano: "会保留",
    postDopo: "，但不再关联到你的名字：删除它们会破坏其他人的讨论，而他们并没有要求失去这些内容。",
    conferma: "确认",
    scrivi: (parola: string) => `请输入 ${parola}`,
    elimino: "删除中…",
    eliminaDefinitivamente: "永久删除",
  },
});

const INITIAL: AccountState = {};

function Panel({
  title,
  hint,
  danger = false,
  children,
}: {
  title: string;
  hint: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={cx("p5-corner border bg-paper-2 p-5", danger ? "border-hot" : "border-rule")}>
      <h2 className={cx(display, "text-[15px] [font-variation-settings:'wdth'_92]")}>{title}</h2>
      <p className="mt-1 mb-4 text-xs text-ink-3">{hint}</p>
      {children}
    </section>
  );
}

function Feedback({ state }: { state: AccountState }) {
  if (state.error) {
    return (
      <Notice tone="error" className="mb-4">
        {state.error}
      </Notice>
    );
  }
  if (state.success) return <Notice className="mb-4">{state.success}</Notice>;
  return null;
}

export function ChangeEmailForm({ current }: { current: string }) {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(changeEmailAction, INITIAL);

  return (
    <Panel title={t.indirizzoEmail} hint={t.indirizzoEmailNota}>
      <form action={action} noValidate>
        <Feedback state={state} />

        <Field label={t.nuovoIndirizzo} hint={t.attuale(current)}>
          <Input type="email" name="email" autoComplete="email" required defaultValue={current} />
        </Field>

        <Field label={t.passwordAttuale}>
          <Input type="password" name="password" autoComplete="current-password" required />
        </Field>

        {/* chiari e non rossi (24/10): indirizzo e password stanno nella stessa
            pagina, e due comandi rossi pieni non dicono quale conti di piu' */}
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? t.aggiorno : t.cambiaIndirizzo}
        </Button>
      </form>
    </Panel>
  );
}

export function ChangePasswordForm() {
  const t = TESTI[useLocale()];
  const [state, action, pending] = useActionState(changePasswordAction, INITIAL);

  return (
    <Panel title={t.password} hint={t.passwordNota}>
      <form action={action} noValidate>
        <Feedback state={state} />

        <Field label={t.passwordAttuale}>
          <Input type="password" name="current" autoComplete="current-password" required />
        </Field>

        <Field label={t.nuovaPassword} hint={t.almenoDieci}>
          <Input type="password" name="next" autoComplete="new-password" required minLength={10} />
        </Field>

        <Field label={t.ripetila}>
          <Input type="password" name="repeat" autoComplete="new-password" required />
        </Field>

        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? t.aggiorno : t.cambiaPassword}
        </Button>
      </form>
    </Panel>
  );
}

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const locale = useLocale();
  const t = TESTI[locale];
  const phrase = deletePhrase(locale);
  const [state, action, pending] = useActionState(deleteAccountAction, INITIAL);

  return (
    <Panel title={t.eliminaAccount} hint={t.eliminaNota} danger>
      <form action={action} noValidate>
        <Feedback state={state} />

        <p className="mb-4 text-[13px] text-ink-2">
          {t.postPrima} <strong>{t.restano}</strong>
          {t.postDopo}
        </p>

        {hasPassword ? (
          <Field label={t.passwordAttuale}>
            <Input type="password" name="password" autoComplete="current-password" required />
          </Field>
        ) : (
          <p className="mb-4 text-[13px] text-ink-2">{t.senzaPassword}</p>
        )}

        <Field label={t.conferma} hint={t.scrivi(phrase)}>
          <Input name="confirm" required placeholder={phrase} className="font-mono" />
        </Field>

        <Button
          type="submit"
          disabled={pending}
          className="border-hot text-hot hover:bg-hot hover:text-white"
        >
          {pending ? t.elimino : t.eliminaDefinitivamente}
        </Button>
      </form>
    </Panel>
  );
}
