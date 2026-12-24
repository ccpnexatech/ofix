import {
  nextStatus,
  ORDER_ACTIONS,
  ORDER_STATUSES,
  type OrderStatus,
  type Role,
} from '@ofix/shared'
import { describe, expect, it } from 'vitest'
import { guide, otherActions, permissions } from './next-step'

const ME = 'me'
const quote = (status: 'DRAFT' | 'SENT' | 'EXPIRED') => ({ status }) as never

function order(status: OrderStatus, more: object = {}) {
  return {
    status,
    technicalDiagnosis: null,
    assignedTechnician: { id: ME, name: 'Carlos' },
    quotes: [],
    ...more,
  }
}
const person = (role: Role) => ({ id: ME, role })
const written = { technicalDiagnosis: 'Fonte queimada pelo pico de energia.' }

describe('the next step', () => {
  it.each([
    ['RECEIVED', { assignedTechnician: null }, 'ATTENDANT', 'assign', true],
    ['RECEIVED', { assignedTechnician: null }, 'TECHNICIAN', 'assign', false],
    ['RECEIVED', {}, 'TECHNICIAN', 'startDiagnosis', true],
    ['RECEIVED', {}, 'ATTENDANT', 'startDiagnosis', false],
    ['IN_DIAGNOSIS', {}, 'TECHNICIAN', 'diagnose', true],
    ['IN_DIAGNOSIS', written, 'TECHNICIAN', 'quote', true],
    ['QUOTE_SENT', { quotes: [quote('SENT')] }, 'ATTENDANT', 'waitCustomer', true],
    ['QUOTE_SENT', { quotes: [quote('EXPIRED')] }, 'ADMIN', 'renewQuote', true],
    ['REJECTED', {}, 'ATTENDANT', 'renewQuote', false],
    ['APPROVED', {}, 'TECHNICIAN', 'startRepair', true],
    ['IN_REPAIR', {}, 'TECHNICIAN', 'markReady', true],
    ['READY', {}, 'ATTENDANT', 'deliver', true],
    ['READY', {}, 'TECHNICIAN', 'deliver', false],
    ['DELIVERED', {}, 'ATTENDANT', 'delivered', true],
  ] as const)('%s %o as %s is "%s"', (status, more, role, step, mine) => {
    expect(guide(order(status, more), person(role))).toMatchObject({ step, mine })
  })

  it('never offers what the state machine refuses', () => {
    for (const status of ORDER_STATUSES) {
      for (const role of ['ADMIN', 'TECHNICIAN', 'ATTENDANT'] as const) {
        const { action } = guide(order(status), person(role))
        const offered = [...(action ? [action] : []), ...otherActions(order(status), person(role))]
        for (const each of offered) expect(nextStatus(status, each)).toBeDefined()
      }
    }
  })

  /** Every action of the machine is reachable by someone: by the guide, aside or by sending the quote. */
  it('leaves no action without a place in the screen', () => {
    const admin = person('ADMIN')
    const reached = new Set<string>(['SEND_QUOTE'])
    for (const status of ORDER_STATUSES) {
      const current = order(status, { quotes: [quote('SENT')] })
      const { action } = guide(current, admin)
      if (action) reached.add(action)
      for (const each of otherActions(current, admin)) reached.add(each)
    }
    expect([...reached].toSorted()).toEqual([...ORDER_ACTIONS].toSorted())
  })
})

it('only the administrator answers for the customer or cancels', () => {
  const sent = order('QUOTE_SENT', { quotes: [quote('SENT')] })
  expect(otherActions(sent, person('ADMIN'))).toEqual(['APPROVE_QUOTE', 'REJECT_QUOTE', 'CANCEL'])
  expect(otherActions(sent, person('ATTENDANT'))).toEqual([])
  expect(otherActions(sent, person('TECHNICIAN'))).toEqual([])
})

it('separates the counter from the bench', () => {
  expect(permissions(order('IN_DIAGNOSIS'), person('TECHNICIAN'))).toMatchObject({
    assign: false,
    diagnosis: true,
    quote: true,
  })
  expect(permissions(order('IN_DIAGNOSIS'), person('ATTENDANT'))).toMatchObject({
    assign: true,
    diagnosis: false,
    quote: false,
  })
  expect(permissions(order('IN_REPAIR'), person('ADMIN'))).toMatchObject({
    diagnosis: false,
    quote: false,
  })
})
