ALTER TABLE "categories" ADD COLUMN "slug" text;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "color" text;--> statement-breakpoint
UPDATE "categories" SET "slug" = 'model', "color" = '#BFDBFE' WHERE "name" = '모델';--> statement-breakpoint
UPDATE "categories" SET "slug" = 'product', "color" = '#BBF7D0' WHERE "name" = '제품';--> statement-breakpoint
UPDATE "categories" SET "slug" = 'research', "color" = '#DDD6FE' WHERE "name" = '연구';--> statement-breakpoint
UPDATE "categories" SET "slug" = 'policy', "color" = '#FDE68A' WHERE "name" = '정책';--> statement-breakpoint
UPDATE "categories" SET "slug" = 'investment', "color" = '#FBCFE8' WHERE "name" = '투자';--> statement-breakpoint
UPDATE "categories" SET "slug" = 'category-' || "id" WHERE "slug" IS NULL;--> statement-breakpoint
UPDATE "categories" SET "color" = '#E2E8F0' WHERE "color" IS NULL;--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "color" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_slug_unique" UNIQUE("slug");
