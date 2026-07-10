import api, { normalizeList } from './api'

// The caller only ever has one organization — OrganizationViewSet scopes
// the queryset to it, so "list" always returns exactly that one record.
export const getMyOrganization = () =>
  api.get('/orgs/').then(res => normalizeList(res.data)[0])

export const updateOrganization = (id, payload) =>
  api.patch(`/orgs/${id}/`, payload).then(res => res.data)
