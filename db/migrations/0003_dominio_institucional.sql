-- Las cuentas de demostración existentes pasan al dominio institucional antes de exigirlo.
UPDATE "users" SET "email" = replace("email", '@demo', '@utp.ac.pa') WHERE "email" LIKE '%@demo';--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_domain_check" CHECK ("users"."email" ~ '^[^@[:space:]]+@utp[.]ac[.]pa$');
