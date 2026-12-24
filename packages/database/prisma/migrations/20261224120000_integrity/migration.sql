-- ADR-017: the database also guards isolation, amounts, the single active quote and the audit trail.
-- Nothing is deleted or rewritten. If a row breaks a rule, the migration stops and changes nothing.

-- 1. Targets of the composite references
CREATE UNIQUE INDEX "Branch_tenantId_id_key" ON "Branch"("tenantId", "id");
CREATE UNIQUE INDEX "User_tenantId_id_key" ON "User"("tenantId", "id");
CREATE UNIQUE INDEX "Customer_tenantId_id_key" ON "Customer"("tenantId", "id");
CREATE UNIQUE INDEX "Equipment_tenantId_id_key" ON "Equipment"("tenantId", "id");
CREATE UNIQUE INDEX "ServiceOrder_tenantId_id_key" ON "ServiceOrder"("tenantId", "id");

-- 2. Every reference carries the company, so a row can never point to another one
ALTER TABLE "User" DROP CONSTRAINT "User_branchId_fkey";
ALTER TABLE "User" ADD CONSTRAINT "User_company_branch_fkey" FOREIGN KEY ("tenantId", "branchId") REFERENCES "Branch"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Equipment" DROP CONSTRAINT "Equipment_customerId_fkey";
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_company_customer_fkey" FOREIGN KEY ("tenantId", "customerId") REFERENCES "Customer"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_branchId_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_branch_fkey" FOREIGN KEY ("tenantId", "branchId") REFERENCES "Branch"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_customerId_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_customer_fkey" FOREIGN KEY ("tenantId", "customerId") REFERENCES "Customer"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_equipmentId_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_equipment_fkey" FOREIGN KEY ("tenantId", "equipmentId") REFERENCES "Equipment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_assignedTechnicianId_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_technician_fkey" FOREIGN KEY ("tenantId", "assignedTechnicianId") REFERENCES "User"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_createdById_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_author_fkey" FOREIGN KEY ("tenantId", "createdById") REFERENCES "User"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceOrder" DROP CONSTRAINT "ServiceOrder_warrantyParentId_fkey";
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_company_warranty_fkey" FOREIGN KEY ("tenantId", "warrantyParentId") REFERENCES "ServiceOrder"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Quote" DROP CONSTRAINT "Quote_serviceOrderId_fkey";
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_company_order_fkey" FOREIGN KEY ("tenantId", "serviceOrderId") REFERENCES "ServiceOrder"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrderEvent" DROP CONSTRAINT "OrderEvent_serviceOrderId_fkey";
ALTER TABLE "OrderEvent" ADD CONSTRAINT "OrderEvent_company_order_fkey" FOREIGN KEY ("tenantId", "serviceOrderId") REFERENCES "ServiceOrder"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 3. Indexes for the screens. The ones they replace go away
DROP INDEX "Branch_tenantId_idx";
DROP INDEX "User_tenantId_idx";
DROP INDEX "Equipment_tenantId_idx";
DROP INDEX "ServiceOrder_tenantId_status_idx";
DROP INDEX "ServiceOrder_tenantId_branchId_idx";
DROP INDEX "Quote_publicToken_idx";
CREATE INDEX "ServiceOrder_tenantId_status_promisedAt_idx" ON "ServiceOrder"("tenantId", "status", "promisedAt");
CREATE INDEX "ServiceOrder_tenantId_branchId_createdAt_idx" ON "ServiceOrder"("tenantId", "branchId", "createdAt" DESC);
CREATE INDEX "ServiceOrder_tenantId_createdAt_idx" ON "ServiceOrder"("tenantId", "createdAt" DESC);
CREATE INDEX "ServiceOrder_tenantId_deliveredAt_idx" ON "ServiceOrder"("tenantId", "deliveredAt");
CREATE INDEX "Quote_status_tokenExpiresAt_idx" ON "Quote"("status", "tokenExpiresAt");
CREATE INDEX "QuoteItem_quoteId_idx" ON "QuoteItem"("quoteId");
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- 4. One draft or sent quote per order, even with two clicks at the same time
CREATE UNIQUE INDEX "Quote_one_active_per_order" ON "Quote"("serviceOrderId") WHERE "status" IN ('DRAFT', 'SENT');

-- 5. Money in whole cents, never negative, and the subtotal always matches
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_total_not_negative" CHECK ("totalCents" >= 0);
ALTER TABLE "QuoteItem" ADD CONSTRAINT "QuoteItem_amounts" CHECK (
  "quantity" >= 1 AND "unitPriceCents" >= 0 AND "subtotalCents" = "quantity" * "unitPriceCents"
);

-- 6. The audit trail only grows (ADR-004)
CREATE FUNCTION refuse_event_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'OrderEvent is append-only (ADR-004)';
END;
$$;
CREATE TRIGGER "OrderEvent_append_only" BEFORE UPDATE OR DELETE ON "OrderEvent"
FOR EACH ROW EXECUTE FUNCTION refuse_event_change();
