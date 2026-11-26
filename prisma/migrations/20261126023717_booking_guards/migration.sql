-- Um horário só pode ter um agendamento ativo (pendente ou confirmado).
CREATE UNIQUE INDEX "Booking_active_slot_key" ON "Booking" ("startsAt") WHERE "status" IN ('PENDING', 'CONFIRMED');

-- Regras de sanidade da agenda.
ALTER TABLE "AvailabilityRule" ADD CONSTRAINT "AvailabilityRule_weekday_check" CHECK ("weekday" BETWEEN 0 AND 6);
ALTER TABLE "AvailabilityRule" ADD CONSTRAINT "AvailabilityRule_range_check" CHECK ("startMinute" >= 0 AND "endMinute" <= 1440 AND "startMinute" < "endMinute");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_range_check" CHECK ("endsAt" > "startsAt");
ALTER TABLE "Settings" ADD CONSTRAINT "Settings_singleton_check" CHECK ("id" = 1);
