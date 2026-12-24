import type { Locale } from './language.js'

type Sentences = Record<Locale, string>
interface Definition {
  status: number
  /** The business rule behind the refusal, as named in docs/business-rules.md. */
  rule?: `RN-${string}`
  text: Sentences
}

const say = (pt: string, en: string, es: string): Sentences => ({ 'pt-BR': pt, en, es })

/** Every refusal of the API: its status, its rule and what the person reads. {name} is filled in. */
export const ERRORS = {
  UNKNOWN: { status: 500, text: say('Algo deu errado. Tente de novo.', 'Something went wrong. Try again.', 'Algo salió mal. Inténtalo de nuevo.') },
  INTERNAL_ERROR: { status: 500, text: say('Algo deu errado do nosso lado. Tente de novo.', 'Something went wrong on our side. Try again.', 'Algo salió mal de nuestro lado. Inténtalo de nuevo.') },
  API_UNAVAILABLE: { status: 503, text: say('Não conseguimos falar com o servidor. Tente de novo.', 'We could not reach the server. Try again.', 'No pudimos conectar con el servidor. Inténtalo de nuevo.') },
  BAD_REQUEST: { status: 400, text: say('Não entendemos o pedido.', 'We could not understand the request.', 'No entendimos la solicitud.') },
  VALIDATION_FAILED: { status: 422, text: say('Confira os campos e tente de novo.', 'Check the fields and try again.', 'Revisa los campos e inténtalo de nuevo.') },
  NOT_FOUND: { status: 404, text: say('Não encontramos o que você pediu.', 'We could not find what you asked for.', 'No encontramos lo que pediste.') },
  TOO_MANY_REQUESTS: { status: 429, text: say('Foram muitas tentativas. Espere um minuto e tente de novo.', 'Too many attempts. Wait a minute and try again.', 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.') },

  UNAUTHENTICATED: { status: 401, text: say('Entre para continuar.', 'Sign in to continue.', 'Inicia sesión para continuar.') },
  SESSION_EXPIRED: { status: 401, text: say('Sua sessão terminou. Entre de novo.', 'Your session has ended. Sign in again.', 'Tu sesión terminó. Vuelve a entrar.') },
  INVALID_CREDENTIALS: { status: 401, text: say('E-mail ou senha não conferem.', 'The email or password is not right.', 'El correo o la contraseña no coinciden.') },
  COMPANY_REQUIRED: { status: 422, text: say('Este e-mail está em mais de uma empresa. Diga em qual você quer entrar.', 'This email belongs to more than one company. Say which one you want.', 'Este correo está en más de una empresa. Indica en cuál quieres entrar.') },
  FORBIDDEN: { status: 403, text: say('Seu perfil não permite fazer isso.', 'Your role does not allow this.', 'Tu perfil no permite hacer esto.') },
  OTHER_BRANCH: { status: 403, rule: 'RN-12', text: say('Isso pertence a outra filial. Você só acessa a sua.', 'This belongs to another branch. You can only open your own.', 'Esto pertenece a otra sucursal. Solo accedes a la tuya.') },
  NOT_ASSIGNED_TO_YOU: { status: 403, text: say('Esta OS está com outro técnico.', 'This order is with another technician.', 'Esta orden está con otro técnico.') },
  DIAGNOSIS_ONLY: { status: 403, text: say('Técnicos só alteram o diagnóstico.', 'Technicians can only change the diagnosis.', 'Los técnicos solo cambian el diagnóstico.') },
  DIAGNOSIS_BY_TECHNICIAN: { status: 403, text: say('O diagnóstico é escrito pelo técnico ou pelo administrador.', 'The diagnosis is written by the technician or the administrator.', 'El diagnóstico lo escribe el técnico o el administrador.') },

  ORDER_NOT_FOUND: { status: 404, text: say('Não encontramos esta OS.', 'We could not find this order.', 'No encontramos esta orden.') },
  CUSTOMER_NOT_FOUND: { status: 404, text: say('Não encontramos este cliente.', 'We could not find this customer.', 'No encontramos a este cliente.') },
  EQUIPMENT_NOT_FOUND: { status: 404, text: say('Não encontramos este equipamento.', 'We could not find this device.', 'No encontramos este equipo.') },
  QUOTE_NOT_FOUND: { status: 404, text: say('Não encontramos este orçamento.', 'We could not find this quote.', 'No encontramos este presupuesto.') },
  USER_NOT_FOUND: { status: 404, text: say('Não encontramos este usuário.', 'We could not find this user.', 'No encontramos a este usuario.') },
  BRANCH_NOT_FOUND: { status: 404, text: say('Não encontramos esta filial.', 'We could not find this branch.', 'No encontramos esta sucursal.') },
  MAP_NOT_FOUND: { status: 404, rule: 'RN-15', text: say('Este mapa não existe mais. Peça o link novo.', 'This map no longer exists. Ask for the new link.', 'Este mapa ya no existe. Pide el enlace nuevo.') },

  INVALID_BRANCH: { status: 422, text: say('Escolha uma filial ativa.', 'Choose an active branch.', 'Elige una sucursal activa.') },
  INVALID_CUSTOMER: { status: 422, text: say('Escolha um cliente cadastrado.', 'Choose a registered customer.', 'Elige un cliente registrado.') },
  INVALID_EQUIPMENT: { status: 422, text: say('Escolha um equipamento deste cliente.', 'Choose a device of this customer.', 'Elige un equipo de este cliente.') },
  INVALID_TECHNICIAN: { status: 422, text: say('Escolha um técnico ativo.', 'Choose an active technician.', 'Elige un técnico activo.') },
  TECHNICIAN_OTHER_BRANCH: { status: 422, rule: 'RN-12', text: say('Este técnico trabalha em outra filial.', 'This technician works at another branch.', 'Este técnico trabaja en otra sucursal.') },
  EMAIL_TAKEN: { status: 409, text: say('Já existe um usuário com este e-mail.', 'A user with this email already exists.', 'Ya existe un usuario con este correo.') },
  BRANCH_NAME_TAKEN: { status: 409, text: say('Já existe uma filial com este nome.', 'A branch with this name already exists.', 'Ya existe una sucursal con este nombre.') },

  TRANSITION_NOT_ALLOWED: { status: 422, rule: 'RN-01', text: say('Esta ação não cabe na etapa atual da OS.', 'This action does not fit the current step of the order.', 'Esta acción no corresponde a la etapa actual de la orden.') },
  TECHNICIAN_REQUIRED: { status: 422, rule: 'RN-02', text: say('Escolha um técnico antes de começar o diagnóstico.', 'Choose a technician before starting the diagnosis.', 'Elige un técnico antes de empezar el diagnóstico.') },
  DIAGNOSIS_REQUIRED: { status: 422, rule: 'RN-03', text: say('Escreva o diagnóstico com pelo menos 20 letras antes de enviar o orçamento.', 'Write a diagnosis of at least 20 characters before sending the quote.', 'Escribe el diagnóstico con al menos 20 letras antes de enviar el presupuesto.') },
  DRAFT_QUOTE_REQUIRED: { status: 422, rule: 'RN-03', text: say('Monte um orçamento antes de enviar.', 'Prepare a quote before sending.', 'Prepara un presupuesto antes de enviarlo.') },
  QUOTE_WITHOUT_VALUE: { status: 422, rule: 'RN-03', text: say('O orçamento precisa de um item e de um total maior que zero.', 'The quote needs an item and a total above zero.', 'El presupuesto necesita un ítem y un total mayor que cero.') },
  NO_SENT_QUOTE: { status: 422, rule: 'RN-04', text: say('Não há orçamento válido esperando resposta.', 'There is no valid quote waiting for an answer.', 'No hay un presupuesto válido esperando respuesta.') },
  REJECTION_REASON_REQUIRED: { status: 422, rule: 'RN-04', text: say('Conte o motivo da recusa, com pelo menos 5 letras.', 'Give the reason for declining, with at least 5 characters.', 'Indica el motivo del rechazo, con al menos 5 letras.') },
  CANCEL_REASON_REQUIRED: { status: 422, rule: 'RN-08', text: say('Conte o motivo do cancelamento, com pelo menos 10 letras.', 'Give the reason for canceling, with at least 10 characters.', 'Indica el motivo de la cancelación, con al menos 10 letras.') },
  WARRANTY_ONLY_DELIVERED: { status: 422, rule: 'RN-07', text: say('Só uma OS entregue pode voltar em garantia.', 'Only a delivered order can return under warranty.', 'Solo una orden entregada puede volver en garantía.') },
  WARRANTY_EXPIRED: { status: 422, rule: 'RN-07', text: say('A garantia terminou em {date}.', 'The warranty ended on {date}.', 'La garantía terminó el {date}.') },
  ORDER_CHANGED: { status: 409, text: say('Outra pessoa acabou de mudar esta OS. Confira a etapa e tente de novo.', 'Someone has just changed this order. Check the step and try again.', 'Otra persona acaba de cambiar esta orden. Revisa la etapa e inténtalo de nuevo.') },
  ORDER_CLOSED: { status: 422, text: say('Esta OS já foi encerrada.', 'This order is already closed.', 'Esta orden ya está cerrada.') },
  FIELD_LOCKED: { status: 422, text: say('Este dado não pode mais mudar nesta etapa da OS.', 'This cannot change anymore at this step of the order.', 'Este dato ya no puede cambiar en esta etapa de la orden.') },

  ORDER_NOT_QUOTABLE: { status: 422, text: say('Esta OS não aceita um orçamento novo nesta etapa.', 'This order does not take a new quote at this step.', 'Esta orden no acepta un presupuesto nuevo en esta etapa.') },
  ACTIVE_QUOTE_EXISTS: { status: 422, text: say('Já existe um orçamento em aberto para esta OS.', 'This order already has an open quote.', 'Ya existe un presupuesto abierto para esta orden.') },
  QUOTE_NOT_EDITABLE: { status: 422, text: say('Só um orçamento em rascunho pode mudar.', 'Only a draft quote can change.', 'Solo un presupuesto en borrador puede cambiar.') },
  ONLY_LATEST_QUOTE: { status: 422, text: say('Envie a versão mais nova do orçamento.', 'Send the newest version of the quote.', 'Envía la versión más nueva del presupuesto.') },
  QUOTE_EXPIRED: { status: 410, rule: 'RN-05', text: say('Este orçamento venceu. Peça um novo à assistência.', 'This quote has expired. Ask the shop for a new one.', 'Este presupuesto venció. Pide uno nuevo al taller.') },
  QUOTE_SUPERSEDED: { status: 410, text: say('Há uma versão mais nova deste orçamento. Use o link novo.', 'There is a newer version of this quote. Use the new link.', 'Hay una versión más nueva de este presupuesto. Usa el enlace nuevo.') },
  QUOTE_ALREADY_DECIDED: { status: 422, text: say('Este orçamento já foi respondido.', 'This quote has already been answered.', 'Este presupuesto ya fue respondido.') },

  ASSISTANT_UNAVAILABLE: { status: 503, text: say('A Fia não está disponível agora.', 'Fia is not available right now.', 'Fia no está disponible ahora.') },
  ASSISTANT_REFUSED: { status: 422, text: say('A Fia não pode responder a isso. Pergunte de outro jeito.', 'Fia cannot answer that. Ask in another way.', 'Fia no puede responder a eso. Pregunta de otra manera.') },
  ASSISTANT_CUT: { status: 422, text: say('A resposta ficou longa demais. Faça uma pergunta mais específica.', 'The answer was too long. Ask something more specific.', 'La respuesta fue demasiado larga. Haz una pregunta más específica.') },
} as const satisfies Record<string, Definition>

export type ErrorCode = keyof typeof ERRORS
export type ErrorValues = Record<string, string | number>

export const isErrorCode = (value: string): value is ErrorCode => Object.hasOwn(ERRORS, value)

/** A code we do not know never reaches the person. */
export function errorSentence(code: string, locale: Locale, values: ErrorValues = {}): string {
  const { text } = ERRORS[isErrorCode(code) ? code : 'UNKNOWN']
  return text[locale].replaceAll(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
}

export const statusOf = (code: ErrorCode): number => ERRORS[code].status
export function ruleOf(code: ErrorCode): string | undefined {
  const definition: Definition = ERRORS[code]
  return definition.rule
}
