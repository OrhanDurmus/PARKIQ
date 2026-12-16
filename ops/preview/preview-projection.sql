-- Preview metadata only. Defaults, generation expressions, platform ACLs and service configuration are not cloned.
create schema auth;create schema storage;create schema rp_retention_preview;create schema rotapark_shield_private;
create type auth.aal_level as enum ('aal1','aal2','aal3');;
create type auth.code_challenge_method as enum ('s256','plain');;
create type auth.factor_status as enum ('unverified','verified');;
create type auth.factor_type as enum ('totp','webauthn','phone','recovery_code');;
create type auth.oauth_authorization_status as enum ('pending','approved','denied','expired');;
create type auth.oauth_client_type as enum ('public','confidential');;
create type auth.oauth_registration_type as enum ('dynamic','manual');;
create type auth.oauth_response_type as enum ('code');;
create type auth.one_time_token_type as enum ('confirmation_token','reauthentication_token','recovery_token','email_change_token_new','email_change_token_current','phone_change_token');;
create type storage.buckettype as enum ('STANDARD','ANALYTICS','VECTOR');;
create table auth.audit_log_entries(instance_id uuid, id uuid NOT NULL, payload json, created_at timestamp with time zone, ip_address character varying(64));alter table auth.audit_log_entries enable row level security;
create table auth.custom_oauth_providers(id uuid, provider_type text NOT NULL, identifier text NOT NULL, name text NOT NULL, client_id text NOT NULL, client_secret text NOT NULL, acceptable_client_ids text[], scopes text[], pkce_enabled boolean, attribute_mapping jsonb, authorization_params jsonb, enabled boolean, email_optional boolean, issuer text, discovery_url text, skip_nonce_check boolean, cached_discovery jsonb, discovery_cached_at timestamp with time zone, authorization_url text, token_url text, userinfo_url text, jwks_uri text, created_at timestamp with time zone, updated_at timestamp with time zone, custom_claims_allowlist text[], client_auth_method text, client_assertion_audience text);
create table auth.flow_state(id uuid NOT NULL, user_id uuid, auth_code text, code_challenge_method auth.code_challenge_method, code_challenge text, provider_type text NOT NULL, provider_access_token text, provider_refresh_token text, created_at timestamp with time zone, updated_at timestamp with time zone, authentication_method text NOT NULL, auth_code_issued_at timestamp with time zone, invite_token text, referrer text, oauth_client_state_id uuid, linking_target_id uuid, email_optional boolean);alter table auth.flow_state enable row level security;
create table auth.identities(provider_id text NOT NULL, user_id uuid NOT NULL, identity_data jsonb NOT NULL, provider text NOT NULL, last_sign_in_at timestamp with time zone, created_at timestamp with time zone, updated_at timestamp with time zone, email text, id uuid);alter table auth.identities enable row level security;
create table auth.instances(id uuid NOT NULL, uuid uuid, raw_base_config text, created_at timestamp with time zone, updated_at timestamp with time zone);alter table auth.instances enable row level security;
create table auth.mfa_amr_claims(session_id uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, authentication_method text NOT NULL, id uuid NOT NULL);alter table auth.mfa_amr_claims enable row level security;
create table auth.mfa_challenges(id uuid NOT NULL, factor_id uuid NOT NULL, created_at timestamp with time zone NOT NULL, verified_at timestamp with time zone, ip_address inet NOT NULL, otp_code text, web_authn_session_data jsonb);alter table auth.mfa_challenges enable row level security;
create table auth.mfa_factors(id uuid NOT NULL, user_id uuid NOT NULL, friendly_name text, factor_type auth.factor_type NOT NULL, status auth.factor_status NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, secret text, phone text, last_challenged_at timestamp with time zone, web_authn_credential jsonb, web_authn_aaguid uuid, last_webauthn_challenge_data jsonb);alter table auth.mfa_factors enable row level security;
create table auth.mfa_recovery_code_sets(id uuid NOT NULL, user_id uuid NOT NULL, mfa_factor_id uuid NOT NULL, failed_verification_count integer, verification_locked_until timestamp with time zone, created_at timestamp with time zone, updated_at timestamp with time zone);
create table auth.mfa_recovery_codes(id uuid NOT NULL, mfa_recovery_code_set_id uuid NOT NULL, code_hash text NOT NULL, consumed_at timestamp with time zone, created_at timestamp with time zone);
create table auth.oauth_authorizations(id uuid NOT NULL, authorization_id text NOT NULL, client_id uuid NOT NULL, user_id uuid, redirect_uri text NOT NULL, scope text NOT NULL, state text, resource text, code_challenge text, code_challenge_method auth.code_challenge_method, response_type auth.oauth_response_type, status auth.oauth_authorization_status, authorization_code text, created_at timestamp with time zone, expires_at timestamp with time zone, approved_at timestamp with time zone, nonce text);
create table auth.oauth_client_states(id uuid NOT NULL, provider_type text NOT NULL, code_verifier text, created_at timestamp with time zone NOT NULL);
create table auth.oauth_clients(id uuid NOT NULL, client_secret_hash text, registration_type auth.oauth_registration_type NOT NULL, redirect_uris text NOT NULL, grant_types text NOT NULL, client_name text, client_uri text, logo_uri text, created_at timestamp with time zone, updated_at timestamp with time zone, deleted_at timestamp with time zone, client_type auth.oauth_client_type, token_endpoint_auth_method text NOT NULL);
create table auth.oauth_consents(id uuid NOT NULL, user_id uuid NOT NULL, client_id uuid NOT NULL, scopes text NOT NULL, granted_at timestamp with time zone, revoked_at timestamp with time zone);
create table auth.one_time_tokens(id uuid NOT NULL, user_id uuid NOT NULL, token_type auth.one_time_token_type NOT NULL, token_hash text NOT NULL, relates_to text NOT NULL, created_at timestamp without time zone, updated_at timestamp without time zone, expires_at timestamp with time zone, link_token_hash text);alter table auth.one_time_tokens enable row level security;
create table auth.refresh_tokens(instance_id uuid, id bigint, token character varying(255), user_id character varying(255), revoked boolean, created_at timestamp with time zone, updated_at timestamp with time zone, parent character varying(255), session_id uuid);alter table auth.refresh_tokens enable row level security;
create table auth.saml_providers(id uuid NOT NULL, sso_provider_id uuid NOT NULL, entity_id text NOT NULL, metadata_xml text NOT NULL, metadata_url text, attribute_mapping jsonb, created_at timestamp with time zone, updated_at timestamp with time zone, name_id_format text, dedicated_scope boolean);alter table auth.saml_providers enable row level security;
create table auth.saml_relay_states(id uuid NOT NULL, sso_provider_id uuid NOT NULL, request_id text NOT NULL, for_email text, redirect_to text, created_at timestamp with time zone, updated_at timestamp with time zone, flow_state_id uuid);alter table auth.saml_relay_states enable row level security;
create table auth.schema_migrations(version character varying(255) NOT NULL);alter table auth.schema_migrations enable row level security;
create table auth.scim_tokens(id uuid NOT NULL, sso_provider_id uuid NOT NULL, token_hash text NOT NULL, prefix text NOT NULL, created_at timestamp with time zone, expires_at timestamp with time zone, revoked_at timestamp with time zone, last_used_at timestamp with time zone);
create table auth.scim_users(id uuid NOT NULL, sso_provider_id uuid NOT NULL, user_id uuid, resource jsonb NOT NULL, user_name text, external_id text, active boolean, created_at timestamp with time zone, updated_at timestamp with time zone, deleted_at timestamp with time zone);
create table auth.sessions(id uuid NOT NULL, user_id uuid NOT NULL, created_at timestamp with time zone, updated_at timestamp with time zone, factor_id uuid, aal auth.aal_level, not_after timestamp with time zone, refreshed_at timestamp without time zone, user_agent text, ip inet, tag text, oauth_client_id uuid, refresh_token_hmac_key text, refresh_token_counter bigint, scopes text);alter table auth.sessions enable row level security;
create table auth.sso_domains(id uuid NOT NULL, sso_provider_id uuid NOT NULL, domain text NOT NULL, created_at timestamp with time zone, updated_at timestamp with time zone);alter table auth.sso_domains enable row level security;
create table auth.sso_providers(id uuid NOT NULL, resource_id text, created_at timestamp with time zone, updated_at timestamp with time zone, disabled boolean);alter table auth.sso_providers enable row level security;
create table auth.users(instance_id uuid, id uuid NOT NULL, aud character varying(255), role character varying(255), email character varying(255), encrypted_password character varying(255), email_confirmed_at timestamp with time zone, invited_at timestamp with time zone, confirmation_token character varying(255), confirmation_sent_at timestamp with time zone, recovery_token character varying(255), recovery_sent_at timestamp with time zone, email_change_token_new character varying(255), email_change character varying(255), email_change_sent_at timestamp with time zone, last_sign_in_at timestamp with time zone, raw_app_meta_data jsonb, raw_user_meta_data jsonb, is_super_admin boolean, created_at timestamp with time zone, updated_at timestamp with time zone, phone text, phone_confirmed_at timestamp with time zone, phone_change text, phone_change_token character varying(255), phone_change_sent_at timestamp with time zone, confirmed_at timestamp with time zone, email_change_token_current character varying(255), email_change_confirm_status smallint, banned_until timestamp with time zone, reauthentication_token character varying(255), reauthentication_sent_at timestamp with time zone, is_sso_user boolean, deleted_at timestamp with time zone, is_anonymous boolean);alter table auth.users enable row level security;
create table auth.webauthn_challenges(id uuid, user_id uuid, challenge_type text NOT NULL, session_data jsonb NOT NULL, created_at timestamp with time zone, expires_at timestamp with time zone NOT NULL);
create table auth.webauthn_credentials(id uuid, user_id uuid NOT NULL, credential_id bytea NOT NULL, public_key bytea NOT NULL, attestation_type text, aaguid uuid, sign_count bigint, transports jsonb, backup_eligible boolean, backed_up boolean, friendly_name text, created_at timestamp with time zone, updated_at timestamp with time zone, last_used_at timestamp with time zone);
create table public.rotapark_account_deletion_requests(user_id uuid NOT NULL, request_id uuid, requested_at timestamp with time zone, verified_at timestamp with time zone, verified_session uuid, kv_verified boolean, window_start timestamp with time zone, attempts integer);alter table public.rotapark_account_deletion_requests enable row level security;
create table public.rotapark_member_bans(user_id uuid NOT NULL, blocked_at timestamp with time zone, blocked_by uuid, reason text);alter table public.rotapark_member_bans enable row level security;
create table public.rotapark_member_unblock_audit(id bigint, user_id uuid NOT NULL, unblocked_by uuid NOT NULL, original_reason text NOT NULL, unblock_reason text NOT NULL, unblocked_at timestamp with time zone);alter table public.rotapark_member_unblock_audit enable row level security;
create table public.rotapark_role_audit(id bigint, actor_id uuid, target_id uuid, previous_role text, new_role text NOT NULL, occurred_at timestamp with time zone);alter table public.rotapark_role_audit enable row level security;
create table public.rotapark_shield_events(revision integer NOT NULL, occurred_at timestamp with time zone, actor uuid NOT NULL, mode text NOT NULL, expires_at timestamp with time zone);alter table public.rotapark_shield_events enable row level security;
create table public.rotapark_shield_state(singleton boolean, mode text, revision integer, expires_at timestamp with time zone);alter table public.rotapark_shield_state enable row level security;
create table public.rotapark_staff_permission_audit(id bigint, actor_id uuid NOT NULL, target_role text, target_user_id uuid, permission_key text NOT NULL, previous_enabled boolean, new_enabled boolean, created_at timestamp with time zone, reason text);alter table public.rotapark_staff_permission_audit enable row level security;
create table public.rotapark_staff_role_permissions(staff_role text NOT NULL, permission_key text NOT NULL, enabled boolean, updated_at timestamp with time zone, updated_by uuid);alter table public.rotapark_staff_role_permissions enable row level security;
create table public.rotapark_staff_roles(user_id uuid NOT NULL, role text NOT NULL, assigned_by uuid, assigned_at timestamp with time zone);alter table public.rotapark_staff_roles enable row level security;
create table public.rotapark_staff_user_permissions(user_id uuid NOT NULL, permission_key text NOT NULL, enabled boolean NOT NULL, updated_at timestamp with time zone, updated_by uuid);alter table public.rotapark_staff_user_permissions enable row level security;
create table rotapark_shield_private.flash_pending(actor uuid NOT NULL, operation_id uuid NOT NULL, intent jsonb NOT NULL, snapshot jsonb, lease uuid NOT NULL, deadline timestamp with time zone NOT NULL);
create table rotapark_shield_private.management_writes(actor uuid NOT NULL, operation_id uuid NOT NULL, operation text NOT NULL, fingerprint text NOT NULL, resource_group text, state text NOT NULL, response_status integer, accepted_at timestamp with time zone, finished_at timestamp with time zone, reconciled_at timestamp with time zone, reconciled_by name, reconciliation_reason text);alter table rotapark_shield_private.management_writes enable row level security;
create table rp_retention_preview.fixture_scope(source text NOT NULL, pk bigint NOT NULL, stamp bytea NOT NULL, held boolean);
create table rp_retention_preview.records(receipt uuid, kind text NOT NULL, event_at timestamp with time zone, sample text, hold boolean);
create table rp_retention_preview.restore_guard(digest bytea NOT NULL, until_at timestamp with time zone NOT NULL);
create table rp_retention_preview.rules(kind text NOT NULL, lifetime interval NOT NULL);
create table storage.bucket_lifecycle_states(bucket_id text NOT NULL, generation uuid, next_run_at timestamp with time zone, claim_id uuid, claim_until timestamp with time zone, continuation jsonb, last_started_at timestamp with time zone, last_completed_at timestamp with time zone, last_success_at timestamp with time zone, last_result jsonb, failure_count integer, last_error jsonb, updated_at timestamp with time zone);alter table storage.bucket_lifecycle_states enable row level security;
create table storage.buckets(id text NOT NULL, name text NOT NULL, owner uuid, created_at timestamp with time zone, updated_at timestamp with time zone, public boolean, avif_autodetection boolean, file_size_limit bigint, allowed_mime_types text[], owner_id text, type storage.buckettype, versioning_status text, lifecycle_configuration jsonb, lifecycle_configuration_generation uuid);alter table storage.buckets enable row level security;
create table storage.buckets_analytics(name text NOT NULL, type storage.buckettype, format text, created_at timestamp with time zone, updated_at timestamp with time zone, id uuid, deleted_at timestamp with time zone);alter table storage.buckets_analytics enable row level security;
create table storage.buckets_vectors(id text NOT NULL, type storage.buckettype, created_at timestamp with time zone, updated_at timestamp with time zone);alter table storage.buckets_vectors enable row level security;
create table storage.lifecycle_abandoned_artifacts(bucket_id text NOT NULL, key text NOT NULL, name text NOT NULL, version text, attempted_at timestamp with time zone);alter table storage.lifecycle_abandoned_artifacts enable row level security;
create table storage.migrations(id integer NOT NULL, name character varying(100) NOT NULL, hash character varying(40) NOT NULL, executed_at timestamp without time zone);alter table storage.migrations enable row level security;
create table storage.objects(id uuid, bucket_id text, name text, owner uuid, created_at timestamp with time zone, updated_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, path_tokens text[], version text, owner_id text, user_metadata jsonb, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean);alter table storage.objects enable row level security;
create table storage.s3_multipart_uploads(id text NOT NULL, in_progress_size bigint, upload_signature text NOT NULL, bucket_id text NOT NULL, key text NOT NULL, version text NOT NULL, owner_id text, created_at timestamp with time zone, user_metadata jsonb, metadata jsonb);alter table storage.s3_multipart_uploads enable row level security;
create table storage.s3_multipart_uploads_parts(id uuid, upload_id text NOT NULL, size bigint, part_number integer NOT NULL, bucket_id text NOT NULL, key text NOT NULL, etag text NOT NULL, owner_id text, version text NOT NULL, created_at timestamp with time zone);alter table storage.s3_multipart_uploads_parts enable row level security;
create table storage.vector_indexes(id text, name text NOT NULL, bucket_id text NOT NULL, data_type text NOT NULL, dimension integer NOT NULL, distance_metric text NOT NULL, metadata_configuration jsonb, created_at timestamp with time zone, updated_at timestamp with time zone);alter table storage.vector_indexes enable row level security;
alter table auth.one_time_tokens add constraint one_time_tokens_pkey PRIMARY KEY (id);;
alter table auth.saml_providers add constraint saml_providers_pkey PRIMARY KEY (id);;
alter table auth.oauth_clients add constraint oauth_clients_pkey PRIMARY KEY (id);;
alter table auth.webauthn_credentials add constraint webauthn_credentials_pkey PRIMARY KEY (id);;
alter table auth.custom_oauth_providers add constraint custom_oauth_providers_identifier_key UNIQUE (identifier);;
alter table auth.custom_oauth_providers add constraint custom_oauth_providers_pkey PRIMARY KEY (id);;
alter table auth.webauthn_challenges add constraint webauthn_challenges_pkey PRIMARY KEY (id);;
alter table auth.scim_users add constraint scim_users_pkey PRIMARY KEY (id);;
alter table auth.scim_tokens add constraint scim_tokens_pkey PRIMARY KEY (id);;
alter table auth.mfa_recovery_code_sets add constraint mfa_recovery_code_sets_mfa_factor_id_key UNIQUE (mfa_factor_id);;
alter table auth.mfa_recovery_code_sets add constraint mfa_recovery_code_sets_pkey PRIMARY KEY (id);;
alter table auth.mfa_recovery_code_sets add constraint mfa_recovery_code_sets_user_id_key UNIQUE (user_id);;
alter table auth.mfa_recovery_codes add constraint mfa_recovery_codes_pkey PRIMARY KEY (id);;
alter table storage.migrations add constraint migrations_name_key UNIQUE (name);;
alter table storage.migrations add constraint migrations_pkey PRIMARY KEY (id);;
alter table storage.s3_multipart_uploads_parts add constraint s3_multipart_uploads_parts_pkey PRIMARY KEY (id);;
alter table storage.objects add constraint objects_pkey PRIMARY KEY (id);;
alter table storage.buckets add constraint buckets_pkey PRIMARY KEY (id);;
alter table storage.s3_multipart_uploads add constraint s3_multipart_uploads_pkey PRIMARY KEY (id);;
alter table storage.buckets_vectors add constraint buckets_vectors_pkey PRIMARY KEY (id);;
alter table storage.vector_indexes add constraint vector_indexes_pkey PRIMARY KEY (id);;
alter table storage.buckets_analytics add constraint buckets_analytics_pkey PRIMARY KEY (id);;
alter table storage.bucket_lifecycle_states add constraint bucket_lifecycle_states_pkey PRIMARY KEY (bucket_id);;
alter table storage.lifecycle_abandoned_artifacts add constraint lifecycle_abandoned_artifacts_pkey PRIMARY KEY (bucket_id, key);;
alter table public.rotapark_role_audit add constraint rotapark_role_audit_pkey PRIMARY KEY (id);;
alter table public.rotapark_member_bans add constraint rotapark_member_bans_pkey PRIMARY KEY (user_id);;
alter table public.rotapark_staff_roles add constraint rotapark_staff_roles_pkey PRIMARY KEY (user_id);;
alter table public.rotapark_member_unblock_audit add constraint rotapark_member_unblock_audit_pkey PRIMARY KEY (id);;
alter table public.rotapark_shield_state add constraint rotapark_shield_state_pkey PRIMARY KEY (singleton);;
alter table public.rotapark_shield_events add constraint rotapark_shield_events_pkey PRIMARY KEY (revision);;
alter table public.rotapark_staff_role_permissions add constraint rotapark_staff_role_permissions_pkey PRIMARY KEY (staff_role, permission_key);;
alter table public.rotapark_staff_user_permissions add constraint rotapark_staff_user_permissions_pkey PRIMARY KEY (user_id, permission_key);;
alter table public.rotapark_staff_permission_audit add constraint rotapark_staff_permission_audit_pkey PRIMARY KEY (id);;
alter table rotapark_shield_private.management_writes add constraint management_writes_pkey PRIMARY KEY (actor, operation_id);;
alter table rotapark_shield_private.flash_pending add constraint flash_pending_pkey PRIMARY KEY (operation_id);;
alter table rp_retention_preview.rules add constraint rules_pkey PRIMARY KEY (kind);;
alter table rp_retention_preview.records add constraint records_pkey PRIMARY KEY (receipt);;
alter table rp_retention_preview.restore_guard add constraint restore_guard_pkey PRIMARY KEY (digest);;
alter table rp_retention_preview.fixture_scope add constraint fixture_scope_pkey PRIMARY KEY (source, pk);;
alter table public.rotapark_account_deletion_requests add constraint rotapark_account_deletion_requests_pkey PRIMARY KEY (user_id);;
alter table public.rotapark_account_deletion_requests add constraint rotapark_account_deletion_requests_request_id_key UNIQUE (request_id);;
alter table auth.saml_relay_states add constraint saml_relay_states_pkey PRIMARY KEY (id);;
alter table auth.flow_state add constraint flow_state_pkey PRIMARY KEY (id);;
alter table auth.instances add constraint instances_pkey PRIMARY KEY (id);;
alter table auth.schema_migrations add constraint schema_migrations_pkey PRIMARY KEY (version);;
alter table auth.refresh_tokens add constraint refresh_tokens_pkey PRIMARY KEY (id);;
alter table auth.refresh_tokens add constraint refresh_tokens_token_unique UNIQUE (token);;
alter table auth.users add constraint users_phone_key UNIQUE (phone);;
alter table auth.users add constraint users_pkey PRIMARY KEY (id);;
alter table auth.audit_log_entries add constraint audit_log_entries_pkey PRIMARY KEY (id);;
alter table auth.sso_domains add constraint sso_domains_pkey PRIMARY KEY (id);;
alter table auth.mfa_amr_claims add constraint amr_id_pk PRIMARY KEY (id);;
alter table auth.mfa_amr_claims add constraint mfa_amr_claims_session_id_authentication_method_pkey UNIQUE (session_id, authentication_method);;
alter table auth.identities add constraint identities_pkey PRIMARY KEY (id);;
alter table auth.identities add constraint identities_provider_id_provider_unique UNIQUE (provider_id, provider);;
alter table auth.sessions add constraint sessions_pkey PRIMARY KEY (id);;
alter table auth.saml_providers add constraint saml_providers_entity_id_key UNIQUE (entity_id);;
alter table auth.mfa_challenges add constraint mfa_challenges_pkey PRIMARY KEY (id);;
alter table auth.sso_providers add constraint sso_providers_pkey PRIMARY KEY (id);;
alter table auth.mfa_factors add constraint mfa_factors_last_challenged_at_key UNIQUE (last_challenged_at);;
alter table auth.mfa_factors add constraint mfa_factors_pkey PRIMARY KEY (id);;
alter table auth.oauth_consents add constraint oauth_consents_pkey PRIMARY KEY (id);;
alter table auth.oauth_consents add constraint oauth_consents_user_client_unique UNIQUE (user_id, client_id);;
alter table auth.oauth_authorizations add constraint oauth_authorizations_authorization_code_key UNIQUE (authorization_code);;
alter table auth.oauth_authorizations add constraint oauth_authorizations_authorization_id_key UNIQUE (authorization_id);;
alter table auth.oauth_authorizations add constraint oauth_authorizations_pkey PRIMARY KEY (id);;
alter table auth.oauth_client_states add constraint oauth_client_states_pkey PRIMARY KEY (id);;
alter table auth.saml_providers add constraint saml_providers_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;;
alter table auth.saml_relay_states add constraint saml_relay_states_flow_state_id_fkey FOREIGN KEY (flow_state_id) REFERENCES auth.flow_state(id) ON DELETE CASCADE;;
alter table storage.s3_multipart_uploads_parts add constraint s3_multipart_uploads_parts_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);;
alter table auth.saml_relay_states add constraint saml_relay_states_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;;
alter table auth.oauth_authorizations add constraint oauth_authorizations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table public.rotapark_role_audit add constraint rotapark_role_audit_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;;
alter table storage.s3_multipart_uploads_parts add constraint s3_multipart_uploads_parts_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES storage.s3_multipart_uploads(id) ON DELETE CASCADE;;
alter table storage.objects add constraint "objects_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);;
alter table auth.refresh_tokens add constraint refresh_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;;
alter table auth.webauthn_credentials add constraint webauthn_credentials_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table rp_retention_preview.records add constraint records_kind_fkey FOREIGN KEY (kind) REFERENCES rp_retention_preview.rules(kind);;
alter table public.rotapark_role_audit add constraint rotapark_role_audit_target_id_fkey FOREIGN KEY (target_id) REFERENCES auth.users(id) ON DELETE SET NULL;;
alter table storage.s3_multipart_uploads add constraint s3_multipart_uploads_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);;
alter table auth.webauthn_challenges add constraint webauthn_challenges_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.sso_domains add constraint sso_domains_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;;
alter table public.rotapark_member_bans add constraint rotapark_member_bans_blocked_by_fkey FOREIGN KEY (blocked_by) REFERENCES auth.users(id);;
alter table auth.scim_users add constraint scim_users_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;;
alter table auth.mfa_amr_claims add constraint mfa_amr_claims_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;;
alter table auth.scim_users add constraint scim_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;;
alter table public.rotapark_account_deletion_requests add constraint rotapark_account_deletion_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.identities add constraint identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.sessions add constraint sessions_oauth_client_id_fkey FOREIGN KEY (oauth_client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;;
alter table auth.scim_tokens add constraint scim_tokens_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;;
alter table auth.sessions add constraint sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.mfa_recovery_code_sets add constraint mfa_recovery_code_sets_mfa_factor_id_fkey FOREIGN KEY (mfa_factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;;
alter table auth.one_time_tokens add constraint one_time_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.mfa_challenges add constraint mfa_challenges_auth_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;;
alter table storage.vector_indexes add constraint vector_indexes_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets_vectors(id);;
alter table public.rotapark_member_bans add constraint rotapark_member_bans_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.mfa_recovery_code_sets add constraint mfa_recovery_code_sets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table public.rotapark_staff_roles add constraint rotapark_staff_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES auth.users(id);;
alter table auth.mfa_factors add constraint mfa_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.oauth_consents add constraint oauth_consents_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;;
alter table auth.mfa_recovery_codes add constraint mfa_recovery_codes_mfa_recovery_code_set_id_fkey FOREIGN KEY (mfa_recovery_code_set_id) REFERENCES auth.mfa_recovery_code_sets(id) ON DELETE CASCADE;;
alter table storage.bucket_lifecycle_states add constraint bucket_lifecycle_states_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id) ON DELETE CASCADE;;
alter table auth.oauth_consents add constraint oauth_consents_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table public.rotapark_staff_user_permissions add constraint rotapark_staff_user_permissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table public.rotapark_staff_roles add constraint rotapark_staff_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;;
alter table auth.oauth_authorizations add constraint oauth_authorizations_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;;
CREATE OR REPLACE FUNCTION auth.jwt()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
AS $function$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$function$
;
CREATE OR REPLACE FUNCTION auth.uid()
 RETURNS uuid
 LANGUAGE sql
 STABLE
AS $function$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$function$
;
CREATE OR REPLACE FUNCTION public.rotapark_confirm_kv_erasure(subject uuid, ticket uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 update public.rotapark_account_deletion_requests set kv_verified=true where user_id=subject and request_id=ticket and verified_at>now()-interval '10 minutes';
 return found;
end $function$
;
CREATE OR REPLACE FUNCTION public.rotapark_deletion_status()
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('ticket',request_id,'received',requested_at,'due',requested_at+interval '7 days','status',case when kv_verified then 'verified' else 'pending' end)
 from public.rotapark_account_deletion_requests where user_id=auth.uid() and exists(select from auth.sessions s where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now()))
$function$
;
CREATE OR REPLACE FUNCTION public.rotapark_finish_account_deletion(subject uuid, ticket uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform 1 from auth.users where id=subject and email=('qa-delete-'||subject::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or not exists(select 1 from public.rotapark_account_deletion_requests where user_id=subject and request_id=ticket and kv_verified and verified_at>now()-interval '10 minutes' and exists(select from auth.sessions where id=verified_session and user_id=subject and (not_after is null or not_after>now())))
 or exists(select 1 from public.rotapark_staff_roles where user_id=subject or assigned_by=subject)
 or exists(select 1 from public.rotapark_member_bans where user_id=subject or blocked_by=subject)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=subject or updated_by=subject)
 or exists(select 1 from public.rotapark_role_audit where actor_id=subject or target_id=subject)
 or exists(select from public.rotapark_member_unblock_audit where user_id=subject or unblocked_by=subject)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=subject or target_user_id=subject)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=subject)
 or exists(select from public.rotapark_shield_events where actor=subject)
 or exists(select from rotapark_shield_private.management_writes where actor=subject or reconciled_by::text=subject::text)
 or exists(select from storage.objects where owner_id=subject::text)
 then raise insufficient_privilege; end if;
 insert into rp_retention_preview.records(receipt,kind,event_at) values(ticket,'proof',now());
 insert into rp_retention_preview.restore_guard values(sha256(convert_to(subject::text,'UTF8')),now()+interval '30 days');
 delete from auth.users where id=subject;
 return found;
end $function$
;
CREATE OR REPLACE FUNCTION public.rotapark_request_account_deletion()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); ticket uuid;
begin
 if u is null or not exists(select 1 from auth.sessions where user_id=u and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now()) and created_at>now()-interval '10 minutes')
 then raise insufficient_privilege; end if;
 perform 1 from auth.users where id=u and email=('qa-delete-'||u::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or exists(select 1 from public.rotapark_staff_roles where user_id=u or assigned_by=u)
 or exists(select 1 from public.rotapark_member_bans where user_id=u or blocked_by=u)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=u or updated_by=u)
 or exists(select 1 from public.rotapark_role_audit where actor_id=u or target_id=u)
 or exists(select from public.rotapark_member_unblock_audit where user_id=u or unblocked_by=u)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=u or target_user_id=u)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=u)
 or exists(select from public.rotapark_shield_events where actor=u)
 or exists(select from rotapark_shield_private.management_writes where actor=u or reconciled_by::text=u::text)
 or exists(select from storage.objects where owner_id=u::text)
 then raise insufficient_privilege;end if;
 if exists(select from auth.mfa_factors where user_id=u and status='verified') and (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege;end if;
 insert into public.rotapark_account_deletion_requests(user_id,verified_session) values(u,(auth.jwt()->>'session_id')::uuid) on conflict(user_id) do update set kv_verified=false,verified_at=clock_timestamp(),verified_session=(auth.jwt()->>'session_id')::uuid;
 select request_id into strict ticket from public.rotapark_account_deletion_requests where user_id=u;
 return ticket;
end $function$
;
CREATE OR REPLACE FUNCTION public.rp_preview_erasure_state(ticket uuid, fingerprint text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
select case
when fingerprint is null or fingerprint !~ '^[a-f0-9]{64}$' then 'invalid'
when exists(select from auth.users u where encode(sha256(convert_to(u.id::text,'UTF8')),'hex')=fingerprint)
 then 'present'
when exists(select from rp_retention_preview.records r join rp_retention_preview.restore_guard g on g.until_at=r.event_at+interval '30 days'
 where r.kind='proof' and r.receipt=ticket and g.digest=decode(fingerprint,'hex')) then 'verified'
else 'unknown' end
$function$
;
CREATE OR REPLACE FUNCTION rp_retention_preview.reject_restore()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if exists(select from rp_retention_preview.restore_guard where digest=sha256(convert_to(new.id::text,'UTF8')) and until_at>now()) then raise exception 'restore blocked' using errcode='23514';end if;
 return new;
end $function$
;
create trigger rp_preview_restore_guard before insert on auth.users for each row when (new.raw_app_meta_data->>'rp_fixture'='delete-preview-v1') execute function rp_retention_preview.reject_restore();

create policy local_owner on storage.objects for select to authenticated using(owner_id=auth.uid()::text);
grant usage on schema storage,auth to authenticated;
grant select on storage.objects to authenticated;
insert into auth.users(id,email,raw_app_meta_data) select id,'qa-delete-'||id::text||'@example.invalid','{"rp_fixture":"delete-preview-v1"}' from unnest(array[:'lost'::uuid,:'keep'::uuid]) id;
insert into auth.identities(id,provider_id,user_id,identity_data,provider) select gen_random_uuid(),id::text,id,'{}','email' from auth.users;
insert into auth.sessions(id,user_id) select gen_random_uuid(),id from auth.users;
insert into auth.refresh_tokens(id,user_id,session_id,token) select row_number() over(),user_id::text,id,gen_random_uuid()::text from auth.sessions;
insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at) select gen_random_uuid(),id,'totp','verified',now(),now() from auth.users;
insert into auth.mfa_challenges(id,factor_id,created_at,ip_address) select gen_random_uuid(),id,now(),'127.0.0.1' from auth.mfa_factors;
insert into storage.buckets(id,name) values('private','private');
insert into storage.objects(id,bucket_id,owner_id,name) select gen_random_uuid(),'private',id::text,id::text from auth.users;
insert into rotapark_account_deletion_requests(user_id,request_id) select id,gen_random_uuid() from auth.users;

insert into auth.mfa_amr_claims(id,session_id,created_at,updated_at,authentication_method) select gen_random_uuid(),id,now(),now(),'totp' from auth.sessions;
insert into auth.mfa_recovery_code_sets(id,user_id,mfa_factor_id) select gen_random_uuid(),user_id,id from auth.mfa_factors;
insert into auth.mfa_recovery_codes(id,mfa_recovery_code_set_id,code_hash) select gen_random_uuid(),id,gen_random_uuid()::text from auth.mfa_recovery_code_sets;
insert into auth.one_time_tokens(id,user_id,token_type,token_hash,relates_to) select gen_random_uuid(),id,'recovery_token',gen_random_uuid()::text,'test' from auth.users;

insert into rp_retention_preview.rules(kind,lifetime) values('proof',interval '3 years');
update public.rotapark_account_deletion_requests r set kv_verified=true, verified_at=now(), verified_session=(select id from auth.sessions s where s.user_id=r.user_id);
create role anon;
