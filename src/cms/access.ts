import type { Access } from 'payload'
export const isAdmin: Access = ({ req }) => req.user?.role === 'admin'
export const isStaff: Access = ({ req }) => Boolean(req.user)
export const publicOrStaff: Access = ({ req }) => req.user ? true : { _status: { equals: 'published' } }
export const selfOrAdmin: Access = ({ req }) => req.user?.role === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false

