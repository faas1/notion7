import { apiRequest } from "./queryClient";

// Page API
export async function createPage(data: {
  title?: string;
  emoji?: string;
  cover?: string;
  slug?: string;
  type?: 'page' | 'database';
  parentId?: string;
  workspaceId: string;
  createdBy?: string;
  lastEditedBy?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  isPublished?: boolean;
  order?: number;
  properties?: any;
}) {
  const res = await apiRequest("POST", "/api/pages", data);
  return res.json();
}

export async function getPage(id: string) {
  const res = await apiRequest("GET", `/api/pages/${id}`);
  return res.json();
}

export async function getAllPages() {
  const res = await apiRequest("GET", "/api/pages");
  return res.json();
}

export async function updatePage(id: string, data: Partial<{
  title: string;
  emoji: string;
  cover: string;
  slug: string;
  type: 'page' | 'database';
  parentId: string;
  isFavorite: boolean;
  isArchived: boolean;
  isPublished: boolean;
  order: number;
  properties: any;
}>) {
  const res = await apiRequest("PUT", `/api/pages/${id}`, data);
  return res.json();
}

export async function deletePage(id: string) {
  const res = await apiRequest("DELETE", `/api/pages/${id}`);
  return res.json();
}

// Database API
export async function createDatabase(data: {
  pageId: string;
  title?: string;
  description?: string;
  icon?: string;
}) {
  const res = await apiRequest("POST", "/api/databases", data);
  return res.json();
}

export async function getDatabase(id: string) {
  const res = await apiRequest("GET", `/api/databases/${id}`);
  return res.json();
}

export async function updateDatabase(id: string, data: Partial<{
  title: string;
  description: string;
  icon: string;
}>) {
  const res = await apiRequest("PUT", `/api/databases/${id}`, data);
  return res.json();
}

export async function deleteDatabase(id: string) {
  const res = await apiRequest("DELETE", `/api/databases/${id}`);
  return res.json();
}

// Database Properties API
export async function createDatabaseProperty(databaseId: string, data: {
  name: string;
  type: string;
  options?: any;
}) {
  const res = await apiRequest("POST", `/api/databases/${databaseId}/properties`, data);
  return res.json();
}

export async function getDatabaseProperties(databaseId: string) {
  const res = await apiRequest("GET", `/api/databases/${databaseId}/properties`);
  return res.json();
}

export async function updateDatabaseProperty(id: string, data: Partial<{
  name: string;
  type: string;
  options: any;
}>) {
  const res = await apiRequest("PUT", `/api/properties/${id}`, data);
  return res.json();
}

export async function deleteDatabaseProperty(id: string) {
  const res = await apiRequest("DELETE", `/api/properties/${id}`);
  return res.json();
}

// Database Rows API
export async function createDatabaseRow(databaseId: string, data?: {
  pageId?: string;
  order?: number;
}) {
  const res = await apiRequest("POST", `/api/databases/${databaseId}/rows`, data || {});
  return res.json();
}

export async function getDatabaseRows(databaseId: string) {
  const res = await apiRequest("GET", `/api/databases/${databaseId}/rows`);
  return res.json();
}

export async function updateDatabaseRow(id: string, data: Partial<{
  order: number;
}>) {
  const res = await apiRequest("PUT", `/api/rows/${id}`, data);
  return res.json();
}

export async function deleteDatabaseRow(id: string) {
  const res = await apiRequest("DELETE", `/api/rows/${id}`);
  return res.json();
}

// Database Row Values API
export async function setRowValue(rowId: string, propertyId: string, value: any) {
  const res = await apiRequest("PUT", `/api/rows/${rowId}/values/${propertyId}`, { value });
  return res.json();
}

export async function getRowValues(rowId: string) {
  const res = await apiRequest("GET", `/api/rows/${rowId}/values`);
  return res.json();
}

export async function deleteRowValue(rowId: string, propertyId: string) {
  const res = await apiRequest("DELETE", `/api/rows/${rowId}/values/${propertyId}`);
  return res.json();
}

// Database Views API
export async function createDatabaseView(databaseId: string, data: {
  name: string;
  type: string;
  query?: any;
  format?: any;
}) {
  const res = await apiRequest("POST", `/api/databases/${databaseId}/views`, data);
  return res.json();
}

export async function getDatabaseViews(databaseId: string) {
  const res = await apiRequest("GET", `/api/databases/${databaseId}/views`);
  return res.json();
}

export async function updateDatabaseView(id: string, data: Partial<{
  name: string;
  type: string;
  query: any;
  format: any;
}>) {
  const res = await apiRequest("PUT", `/api/views/${id}`, data);
  return res.json();
}

export async function deleteDatabaseView(id: string) {
  const res = await apiRequest("DELETE", `/api/views/${id}`);
  return res.json();
}

// Comments API
export async function createComment(pageId: string, data: {
  blockId?: string;
  parentId?: string;
  content: any;
  createdBy: string;
}) {
  const res = await apiRequest("POST", `/api/pages/${pageId}/comments`, data);
  return res.json();
}

export async function getComments(pageId: string) {
  const res = await apiRequest("GET", `/api/pages/${pageId}/comments`);
  return res.json();
}

export async function updateComment(id: string, data: {
  content: any;
}) {
  const res = await apiRequest("PUT", `/api/comments/${id}`, data);
  return res.json();
}

export async function deleteComment(id: string) {
  const res = await apiRequest("DELETE", `/api/comments/${id}`);
  return res.json();
}

export async function resolveComment(id: string, resolvedBy: string) {
  const res = await apiRequest("POST", `/api/comments/${id}/resolve`, { resolvedBy });
  return res.json();
}

// Permissions API
export async function createPermission(pageId: string, data: {
  userId?: string;
  role: string;
  type: string;
  createdBy: string;
}) {
  const res = await apiRequest("POST", `/api/pages/${pageId}/permissions`, data);
  return res.json();
}

export async function getPermissions(pageId: string) {
  const res = await apiRequest("GET", `/api/pages/${pageId}/permissions`);
  return res.json();
}

export async function updatePermission(id: string, data: Partial<{
  role: string;
}>) {
  const res = await apiRequest("PUT", `/api/permissions/${id}`, data);
  return res.json();
}

export async function deletePermission(id: string) {
  const res = await apiRequest("DELETE", `/api/permissions/${id}`);
  return res.json();
}

export async function createPublicLink(pageId: string, data: {
  role: string;
  type: string;
  createdBy: string;
}) {
  const res = await apiRequest("POST", `/api/pages/${pageId}/public-link`, data);
  return res.json();
}

export async function getPageByPublicId(publicId: string) {
  const res = await apiRequest("GET", `/api/public/${publicId}`);
  return res.json();
}
