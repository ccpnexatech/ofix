import type { CreateOrderBody, ListOrdersQuery, Paginated, UpdateOrderBody } from '@ofix/shared'
import type { OrderScope } from '../../../shared/domain/person.js'
import type { NewEvent, ServiceOrder, StatusChange } from '../entity/service-order.js'

/** Ready to show, with the names of the customer, the device, the branch and the technician. */
export type OrderRow = Readonly<Record<string, unknown>> & { id: string; code: string }
export type OrderDetail = OrderRow & { status: ServiceOrder['status'] }

export type NewOrder = Omit<CreateOrderBody, 'promisedAt'> & {
  promisedAt?: Date | undefined
  createdById: string
  warrantyParentId?: string
}

export interface OrderRepository {
  list(
    query: ListOrdersQuery,
    scope: OrderScope & { customerId?: string },
  ): Promise<Paginated<OrderRow>>
  find(id: string): Promise<ServiceOrder | null>
  detail(id: string): Promise<OrderDetail>
  events(id: string): Promise<unknown[]>
  /**
   * Saves the order, its next code of the year (RN-10) and its event together. "parentEvent" goes to
   * the original order when this one is a return under warranty.
   */
  open(order: NewOrder, event: NewEvent, parentEvent?: NewEvent): Promise<OrderDetail>
  assign(id: string, technicianId: string, event: NewEvent): Promise<void>
  update(id: string, changes: UpdateOrderBody): Promise<void>
  /** False when someone changed the status first. Then nothing is saved. */
  changeStatus(change: StatusChange): Promise<boolean>
}

/** What opening and assigning need to know from the other modules. */
export interface Registry {
  isActiveBranch(id: string): Promise<boolean>
  isCustomer(id: string): Promise<boolean>
  ownsEquipment(customerId: string, equipmentId: string): Promise<boolean>
  technician(id: string): Promise<{ id: string; name: string; branchId: string | null } | null>
}
