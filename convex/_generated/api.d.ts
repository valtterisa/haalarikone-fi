/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from '../auth.js';
import type * as http from '../http.js';
import type * as sites_access from '../sites/access.js';
import type * as sites_admin from '../sites/admin.js';
import type * as sites_buildCi from '../sites/buildCi.js';
import type * as sites_email from '../sites/email.js';
import type * as sites_githubDispatch from '../sites/githubDispatch.js';
import type * as sites_hosting from '../sites/hosting.js';
import type * as sites_internalQueries from '../sites/internalQueries.js';
import type * as sites_members from '../sites/members.js';
import type * as sites_migrations from '../sites/migrations.js';
import type * as sites_mutations from '../sites/mutations.js';
import type * as sites_mutationsInternal from '../sites/mutationsInternal.js';
import type * as sites_publish from '../sites/publish.js';
import type * as sites_queries from '../sites/queries.js';
import type * as sites_syncContent from '../sites/syncContent.js';

import type { ApiFromModules, FilterApi, FunctionReference } from 'convex/server';

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  http: typeof http;
  'sites/access': typeof sites_access;
  'sites/admin': typeof sites_admin;
  'sites/buildCi': typeof sites_buildCi;
  'sites/email': typeof sites_email;
  'sites/githubDispatch': typeof sites_githubDispatch;
  'sites/hosting': typeof sites_hosting;
  'sites/internalQueries': typeof sites_internalQueries;
  'sites/members': typeof sites_members;
  'sites/migrations': typeof sites_migrations;
  'sites/mutations': typeof sites_mutations;
  'sites/mutationsInternal': typeof sites_mutationsInternal;
  'sites/publish': typeof sites_publish;
  'sites/queries': typeof sites_queries;
  'sites/syncContent': typeof sites_syncContent;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<typeof fullApi, FunctionReference<any, 'public'>>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<typeof fullApi, FunctionReference<any, 'internal'>>;

export declare const components: {};
