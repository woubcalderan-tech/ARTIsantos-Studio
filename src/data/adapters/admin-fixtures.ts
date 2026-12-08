import type { AdminService } from '../../domain/contracts/services'
import { dashboard } from '../fixtures/admin'

export const adminFixtures: AdminService = {
  async dashboard() { return dashboard },
}
