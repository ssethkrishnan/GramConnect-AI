import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1784299588864 implements MigrationInterface {
  name = 'InitSchema1784299588864';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "panchayats" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(255) NOT NULL, "code" character varying(64) NOT NULL, "district" character varying(128) NOT NULL, "state" character varying(128) NOT NULL, "status" character varying(32) NOT NULL DEFAULT 'active', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_4bbeffe2c8b003029337a790212" UNIQUE ("code"), CONSTRAINT "PK_ab46298bfea8f5943aa980cb7c1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "wards" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "name" character varying(128) NOT NULL, "ward_number" integer NOT NULL, CONSTRAINT "PK_f67afa72e02ac056570c0dde279" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ede82fa938d526bd39c1f29110" ON "wards" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "tenant_settings" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "key" character varying(128) NOT NULL, "value" jsonb NOT NULL, CONSTRAINT "UQ_524b475e83ea43113e30e45539b" UNIQUE ("panchayat_id", "key"), CONSTRAINT "PK_69225c0ca64bcbbf9af8a217043" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a63d2a33c188c9178d7b357102" ON "tenant_settings" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."roles_code_enum" AS ENUM('citizen', 'household_delegate', 'field_worker', 'supervisor', 'panchayat_official', 'district_administrator', 'auditor')`,
    );
    await queryRunner.query(
      `CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "code" "public"."roles_code_enum" NOT NULL, "label" character varying(128) NOT NULL, CONSTRAINT "UQ_f6d54f95c31b73fb1bdd8e91d0c" UNIQUE ("code"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "phone" character varying(20) NOT NULL, "name" character varying(128), "language" character varying(8) NOT NULL DEFAULT 'ta', "last_login_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8a5a291a8d8656a900e220dfd9" ON "users" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_3202eb12cada34508cbd14f078" ON "users" ("panchayat_id", "phone") `,
    );
    await queryRunner.query(
      `CREATE TABLE "user_roles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, "panchayat_id" uuid NOT NULL, CONSTRAINT "UQ_23ed6f04fe43066df08379fd034" UNIQUE ("user_id", "role_id"), CONSTRAINT "PK_8acd5cf26ebd158416f477de799" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "otp_sessions" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "phone" character varying(20) NOT NULL, "otp_hash" character varying(255) NOT NULL, "attempts" integer NOT NULL DEFAULT '0', "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "consumed_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a01872d2e0111c8824a3fd99912" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "households" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "household_code" character varying(64) NOT NULL, "ward_id" uuid NOT NULL, CONSTRAINT "PK_2b1aef2640717132e9231aac756" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b3d396912827bceff97e23e0a9" ON "households" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "addresses" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "line1" character varying(255) NOT NULL, "line2" character varying(255), "ward_id" uuid NOT NULL, "pincode" character varying(10) NOT NULL, "latitude" numeric(9,6), "longitude" numeric(9,6), CONSTRAINT "PK_745d8f43d3af10ab8247465e450" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f50c4a1895904daca3c620d8ec" ON "addresses" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "citizen_profiles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "user_id" uuid NOT NULL, "household_id" uuid, "address_id" uuid, "date_of_birth" date, "gender" character varying(16), "is_household_head" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_74180041ad4437e4b389830a81a" UNIQUE ("user_id"), CONSTRAINT "PK_40611f4ad750c47bd2744694bbd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_90732b76c1eb317ea7aca52adf" ON "citizen_profiles" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."complaints_lifecyclestatus_enum" AS ENUM('submitted', 'acknowledged', 'assigned', 'in_progress', 'pending_verification', 'closed', 'reopened')`,
    );
    await queryRunner.query(
      `CREATE TABLE "complaints" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "category" character varying(64) NOT NULL, "title" character varying(255) NOT NULL, "description" text NOT NULL, "ward_id" uuid, "latitude" numeric(9,6), "longitude" numeric(9,6), "lifecycleStatus" "public"."complaints_lifecyclestatus_enum" NOT NULL DEFAULT 'submitted', "citizen_id" uuid NOT NULL, "sla_due_at" TIMESTAMP WITH TIME ZONE, "duplicate_of_id" uuid, CONSTRAINT "PK_4b7566a2a489c2cc7c12ed076ad" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_965445badf599a29d74c8f65e2" ON "complaints" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1110de0142d801fc34539daeb1" ON "complaints" ("panchayat_id", "status") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."complaint_events_from_status_enum" AS ENUM('submitted', 'acknowledged', 'assigned', 'in_progress', 'pending_verification', 'closed', 'reopened')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."complaint_events_to_status_enum" AS ENUM('submitted', 'acknowledged', 'assigned', 'in_progress', 'pending_verification', 'closed', 'reopened')`,
    );
    await queryRunner.query(
      `CREATE TABLE "complaint_events" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "complaint_id" uuid NOT NULL, "from_status" "public"."complaint_events_from_status_enum", "to_status" "public"."complaint_events_to_status_enum" NOT NULL, "note" text, "actor_id" uuid NOT NULL, CONSTRAINT "PK_e9979b3ca11620b323d58446a38" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4797ad089b9e5eae24caf613fa" ON "complaint_events" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "complaint_media" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "complaint_id" uuid NOT NULL, "storage_key" character varying(512) NOT NULL, "media_type" character varying(32) NOT NULL, CONSTRAINT "PK_2e7d9b898eecad6987d80b7890d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cc21e45428b442ff842b918419" ON "complaint_media" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "complaint_assignments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "complaint_id" uuid NOT NULL, "assignee_id" uuid NOT NULL, "assigned_by" uuid NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_572e044b03340f077008e56c53c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_975a81ea1cdf2548fa25f3eecf" ON "complaint_assignments" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "complaint_feedback" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'active', "complaint_id" uuid NOT NULL, "rating" integer NOT NULL, "comment" text, CONSTRAINT "UQ_53714da5f27d52027f980705e47" UNIQUE ("complaint_id"), CONSTRAINT "PK_18feefac4a31aa91a0d52113b25" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4c267a13dfe24ab37126cd1e55" ON "complaint_feedback" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "work_orders" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "complaint_id" uuid, "asset_id" uuid, "assignee_id" uuid NOT NULL, "instructions" text NOT NULL, "due_at" TIMESTAMP WITH TIME ZONE, "client_ref" uuid, CONSTRAINT "PK_29f6c1884082ee6f535aed93660" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_595b0816b997c38bff105b26a7" ON "work_orders" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_de1a705b2ba939c53bf1a416b5" ON "work_orders" ("panchayat_id", "assignee_id", "status") `,
    );
    await queryRunner.query(
      `CREATE TABLE "work_order_updates" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "work_order_id" uuid NOT NULL, "note" text, "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "client_ref" uuid, "synced_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_96aca290dd3b4b95c9bf64434df" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3b007a03ea21919228693cd8a5" ON "work_order_updates" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "worker_checkins" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "work_order_id" uuid NOT NULL, "worker_id" uuid NOT NULL, "latitude" numeric(9,6) NOT NULL, "longitude" numeric(9,6) NOT NULL, "storage_key" character varying(512), "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "client_ref" uuid, CONSTRAINT "PK_c2a13351d34f7c86d33f96df5bb" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3fd500157427136b1cc02873b1" ON "worker_checkins" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notices" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "category" character varying(64) NOT NULL, "is_emergency" boolean NOT NULL DEFAULT false, "scheduled_at" TIMESTAMP WITH TIME ZONE, "published_at" TIMESTAMP WITH TIME ZONE, "created_by_official_id" uuid NOT NULL, CONSTRAINT "PK_3eb18c29da25d6935fcbe584237" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_44f366fb50571227350e4ee25b" ON "notices" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5fd94636a61c357b30521471db" ON "notices" ("panchayat_id", "status") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notice_translations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "notice_id" uuid NOT NULL, "language" character varying(8) NOT NULL, "title" character varying(255) NOT NULL, "body" text NOT NULL, CONSTRAINT "PK_7b7f84f17b0c4aa06e493995ebf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0f17a66bb6c2f79c9118dc40f3" ON "notice_translations" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_2bbb89d1d752485ee964ce183d" ON "notice_translations" ("notice_id", "language") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notice_targets" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "notice_id" uuid NOT NULL, "target_type" character varying(32) NOT NULL, "target_ref_id" uuid, CONSTRAINT "PK_47df02d284f7ff0f0cec3422290" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d396b9d01dac2e49186daf3824" ON "notice_targets" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notification_deliveries" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "notice_id" uuid NOT NULL, "user_id" uuid NOT NULL, "channel" character varying(16) NOT NULL, "deliveryStatus" character varying(16) NOT NULL DEFAULT 'pending', "delivered_at" TIMESTAMP WITH TIME ZONE, "read_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_81daeff81f237bd384f7cfc4a4c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0786193c6b69113f6eeebe9c4a" ON "notification_deliveries" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."assets_category_enum" AS ENUM('road', 'streetlight', 'building', 'water_tank', 'vehicle', 'public_facility')`,
    );
    await queryRunner.query(
      `CREATE TABLE "assets" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "name" character varying(255) NOT NULL, "category" "public"."assets_category_enum" NOT NULL, "ward_id" uuid, "condition" character varying(32) NOT NULL DEFAULT 'good', "ownership" character varying(255), CONSTRAINT "PK_da96729a8b113377cfb6a62439c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f9f8b25a34e26c9e8574404ad1" ON "assets" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3c2003688187bc86d475220ebc" ON "assets" ("panchayat_id", "category") `,
    );
    await queryRunner.query(
      `CREATE TABLE "asset_locations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "asset_id" uuid NOT NULL, "latitude" numeric(9,6) NOT NULL, "longitude" numeric(9,6) NOT NULL, "boundary_geojson" jsonb, CONSTRAINT "UQ_d106769b2dbbf657ce411da10d3" UNIQUE ("asset_id"), CONSTRAINT "PK_46ae4382ba27cc95e93b0517cdb" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_64be72137e4cba5d26b127653e" ON "asset_locations" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "asset_media" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "asset_id" uuid NOT NULL, "storage_key" character varying(512) NOT NULL, "caption" character varying(255), CONSTRAINT "PK_ca4ba1fde316ad11efaeacf00af" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2d393e14b629065c20f9ca429d" ON "asset_media" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "asset_maintenance" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "asset_id" uuid NOT NULL, "description" text NOT NULL, "work_order_id" uuid, "performed_at" TIMESTAMP WITH TIME ZONE NOT NULL, "cost" numeric(12,2), CONSTRAINT "PK_e4d2b6acbd5c16ece4d4026ac59" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3dee3a5d5d696eb67f36b55878" ON "asset_maintenance" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "budget_periods" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "year" integer NOT NULL, "is_published" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_cac28b2d57fcd6c7ecab7a3e803" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0693621f208fbafa55cfd27bef" ON "budget_periods" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1ae68b1f8b9b51f798c93b66d9" ON "budget_periods" ("panchayat_id", "year") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."budget_entries_type_enum" AS ENUM('income', 'expense', 'grant', 'project')`,
    );
    await queryRunner.query(
      `CREATE TABLE "budget_entries" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'draft', "budget_period_id" uuid NOT NULL, "type" "public"."budget_entries_type_enum" NOT NULL, "category" character varying(128) NOT NULL, "allocated_amount" numeric(14,2) NOT NULL, "utilized_amount" numeric(14,2) NOT NULL DEFAULT '0', "import_id" uuid, CONSTRAINT "PK_6715fe0037608fa2d23f7b02280" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1c00b3d96c23c889445b2a5046" ON "budget_entries" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3c028253a29db3a26b7693a716" ON "budget_entries" ("panchayat_id", "budget_period_id", "category") `,
    );
    await queryRunner.query(
      `CREATE TABLE "budget_imports" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "budget_period_id" uuid NOT NULL, "file_name" character varying(255) NOT NULL, "storage_key" character varying(512) NOT NULL, "row_count" integer, "approved_by" uuid, CONSTRAINT "PK_84a2dfb877409a0add93b882c9f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_61cf07781ff91c68530ce26ca2" ON "budget_imports" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "budget_import_errors" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "budget_import_id" uuid NOT NULL, "row_number" integer NOT NULL, "message" text NOT NULL, CONSTRAINT "PK_57b756ff2779cb8a826953ebb9d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_bdce9e802909314ff6f7aa1311" ON "budget_import_errors" ("panchayat_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "audit_events" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "actor_id" uuid NOT NULL, "action" character varying(128) NOT NULL, "entity_type" character varying(128) NOT NULL, "entity_id" uuid, "metadata" jsonb, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_910f64d901a5c3e9878f0d4a407" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8b615fd9fc2a5c77e78db119de" ON "audit_events" ("panchayat_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "data_exports" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "requested_by" uuid NOT NULL, "scope" character varying(128) NOT NULL, "status" character varying(32) NOT NULL DEFAULT 'pending', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_3e8b8b297ef4446f30527695c10" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "approval_requests" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "panchayat_id" uuid NOT NULL, "entity_type" character varying(128) NOT NULL, "entity_id" uuid NOT NULL, "requested_by" uuid NOT NULL, "approved_by" uuid, "status" character varying(32) NOT NULL DEFAULT 'pending', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "decided_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_484806bb8ff331b851fc75973c0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "wards" ADD CONSTRAINT "FK_ede82fa938d526bd39c1f291107" FOREIGN KEY ("panchayat_id") REFERENCES "panchayats"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_87b8888186ca9769c960e926870" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_b23c65e50a758245a33ee35fda1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "citizen_profiles" ADD CONSTRAINT "FK_e9ac7393a4ca3b8aca28bfccb5d" FOREIGN KEY ("household_id") REFERENCES "households"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "citizen_profiles" DROP CONSTRAINT "FK_e9ac7393a4ca3b8aca28bfccb5d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_b23c65e50a758245a33ee35fda1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_87b8888186ca9769c960e926870"`,
    );
    await queryRunner.query(`ALTER TABLE "wards" DROP CONSTRAINT "FK_ede82fa938d526bd39c1f291107"`);
    await queryRunner.query(`DROP TABLE "approval_requests"`);
    await queryRunner.query(`DROP TABLE "data_exports"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_8b615fd9fc2a5c77e78db119de"`);
    await queryRunner.query(`DROP TABLE "audit_events"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_bdce9e802909314ff6f7aa1311"`);
    await queryRunner.query(`DROP TABLE "budget_import_errors"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_61cf07781ff91c68530ce26ca2"`);
    await queryRunner.query(`DROP TABLE "budget_imports"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3c028253a29db3a26b7693a716"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1c00b3d96c23c889445b2a5046"`);
    await queryRunner.query(`DROP TABLE "budget_entries"`);
    await queryRunner.query(`DROP TYPE "public"."budget_entries_type_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1ae68b1f8b9b51f798c93b66d9"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_0693621f208fbafa55cfd27bef"`);
    await queryRunner.query(`DROP TABLE "budget_periods"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3dee3a5d5d696eb67f36b55878"`);
    await queryRunner.query(`DROP TABLE "asset_maintenance"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_2d393e14b629065c20f9ca429d"`);
    await queryRunner.query(`DROP TABLE "asset_media"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_64be72137e4cba5d26b127653e"`);
    await queryRunner.query(`DROP TABLE "asset_locations"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3c2003688187bc86d475220ebc"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_f9f8b25a34e26c9e8574404ad1"`);
    await queryRunner.query(`DROP TABLE "assets"`);
    await queryRunner.query(`DROP TYPE "public"."assets_category_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_0786193c6b69113f6eeebe9c4a"`);
    await queryRunner.query(`DROP TABLE "notification_deliveries"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_d396b9d01dac2e49186daf3824"`);
    await queryRunner.query(`DROP TABLE "notice_targets"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_2bbb89d1d752485ee964ce183d"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_0f17a66bb6c2f79c9118dc40f3"`);
    await queryRunner.query(`DROP TABLE "notice_translations"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_5fd94636a61c357b30521471db"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_44f366fb50571227350e4ee25b"`);
    await queryRunner.query(`DROP TABLE "notices"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3fd500157427136b1cc02873b1"`);
    await queryRunner.query(`DROP TABLE "worker_checkins"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3b007a03ea21919228693cd8a5"`);
    await queryRunner.query(`DROP TABLE "work_order_updates"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_de1a705b2ba939c53bf1a416b5"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_595b0816b997c38bff105b26a7"`);
    await queryRunner.query(`DROP TABLE "work_orders"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_4c267a13dfe24ab37126cd1e55"`);
    await queryRunner.query(`DROP TABLE "complaint_feedback"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_975a81ea1cdf2548fa25f3eecf"`);
    await queryRunner.query(`DROP TABLE "complaint_assignments"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_cc21e45428b442ff842b918419"`);
    await queryRunner.query(`DROP TABLE "complaint_media"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_4797ad089b9e5eae24caf613fa"`);
    await queryRunner.query(`DROP TABLE "complaint_events"`);
    await queryRunner.query(`DROP TYPE "public"."complaint_events_to_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."complaint_events_from_status_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1110de0142d801fc34539daeb1"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_965445badf599a29d74c8f65e2"`);
    await queryRunner.query(`DROP TABLE "complaints"`);
    await queryRunner.query(`DROP TYPE "public"."complaints_lifecyclestatus_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_90732b76c1eb317ea7aca52adf"`);
    await queryRunner.query(`DROP TABLE "citizen_profiles"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_f50c4a1895904daca3c620d8ec"`);
    await queryRunner.query(`DROP TABLE "addresses"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_b3d396912827bceff97e23e0a9"`);
    await queryRunner.query(`DROP TABLE "households"`);
    await queryRunner.query(`DROP TABLE "otp_sessions"`);
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_3202eb12cada34508cbd14f078"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_8a5a291a8d8656a900e220dfd9"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "roles"`);
    await queryRunner.query(`DROP TYPE "public"."roles_code_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_a63d2a33c188c9178d7b357102"`);
    await queryRunner.query(`DROP TABLE "tenant_settings"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_ede82fa938d526bd39c1f29110"`);
    await queryRunner.query(`DROP TABLE "wards"`);
    await queryRunner.query(`DROP TABLE "panchayats"`);
  }
}
