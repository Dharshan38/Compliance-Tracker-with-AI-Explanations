import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  MOCK_ACTIVITY,
  MOCK_COMPANY_SETTINGS,
  MOCK_CONVERSATIONS,
  MOCK_MONTHLY_TRENDS,
  MOCK_NOTIFICATION_PREFS,
  MOCK_NOTIFICATIONS,
  MOCK_RULES,
  MOCK_TASKS,
  MOCK_TEAM,
  MOCK_WORKSPACES,
} from '@/data/mockData'
import { APPROVAL_STATUSES, ROLES } from '@/utils/constants'
import { useAuth } from './AuthContext'

const AppDataContext = createContext(null)
const STORAGE_KEY = 'clearmark_workspace_state_v1'

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AppDataProvider({ children }) {
  const { user, isOwner } = useAuth()
  const initial = useMemo(() => loadPersisted(), [])

  const [workspaces] = useState(MOCK_WORKSPACES)
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(
    initial?.activeWorkspaceId || MOCK_WORKSPACES[0].id
  )
  const [tasks, setTasks] = useState(initial?.tasks || MOCK_TASKS)
  const [rules, setRules] = useState(initial?.rules || MOCK_RULES)
  const [team, setTeam] = useState(initial?.team || MOCK_TEAM)
  const [notifications, setNotifications] = useState(initial?.notifications || MOCK_NOTIFICATIONS)
  const [activity, setActivity] = useState(initial?.activity || MOCK_ACTIVITY)
  const [conversations, setConversations] = useState(initial?.conversations || MOCK_CONVERSATIONS)
  const [companySettings, setCompanySettings] = useState(
    initial?.companySettings || MOCK_COMPANY_SETTINGS
  )
  const [notificationPrefs, setNotificationPrefs] = useState(
    initial?.notificationPrefs || MOCK_NOTIFICATION_PREFS
  )
  const [monthlyTrends] = useState(MOCK_MONTHLY_TRENDS)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeWorkspaceId,
          tasks,
          rules,
          team,
          notifications,
          activity,
          conversations,
          companySettings,
          notificationPrefs,
        })
      )
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }, [
    activeWorkspaceId,
    tasks,
    rules,
    team,
    notifications,
    activity,
    conversations,
    companySettings,
    notificationPrefs,
  ])

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0],
    [workspaces, activeWorkspaceId]
  )

  const workspaceTasks = useMemo(
    () =>
      tasks.filter(
        (t) => (t.workspaceId || MOCK_WORKSPACES[0].id) === activeWorkspaceId
      ),
    [tasks, activeWorkspaceId]
  )

  const visibleTasks = useMemo(() => {
    if (!user) return []
    if (isOwner) return workspaceTasks
    return workspaceTasks.filter((t) => t.assigneeId === user.id)
  }, [workspaceTasks, user, isOwner])

  const pushActivity = useCallback(
    (action, target, taskId = null) => {
      const entry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actorId: user?.id || 'usr-owner-1',
        action,
        target,
        taskId,
        timestamp: new Date().toISOString(),
      }
      setActivity((prev) => [entry, ...prev].slice(0, 30))
    },
    [user]
  )

  const pushNotification = useCallback(({ type = 'assignment', title, message, taskId = null }) => {
    const item = {
      id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      title,
      message,
      taskId,
      read: false,
      createdAt: new Date().toISOString(),
    }
    setNotifications((prev) => [item, ...prev])
  }, [])

  const getMemberById = useCallback(
    (id) => team.find((m) => m.id === id) || null,
    [team]
  )

  const createTask = useCallback(
    (payload) => {
      const existingNums = tasks
        .map((t) => Number.parseInt(String(t.id).replace(/\D+/g, ''), 10))
        .filter((n) => Number.isFinite(n))
      const baseFloor = activeWorkspaceId === 'ws-northstar-eu' ? 2003 : 1052
      const samePrefix = existingNums.filter((n) =>
        activeWorkspaceId === 'ws-northstar-eu' ? n >= 2000 : n < 2000
      )
      const nextNum = Math.max(baseFloor, ...samePrefix) + 1
      const newTask = {
        id: `TSK-${nextNum}`,
        workspaceId: activeWorkspaceId,
        title: payload.title.trim(),
        category: payload.category,
        ruleCode: payload.ruleCode || '',
        priority: payload.priority,
        status: payload.status || 'Pending',
        approvalStatus: APPROVAL_STATUSES.NOT_SUBMITTED,
        dueDate: payload.dueDate,
        assigneeId: payload.assigneeId,
        createdBy: user?.id || 'usr-owner-1',
        updatedAt: new Date().toISOString(),
        description: payload.description?.trim() || '',
        attachments: [],
        comments: [],
        history: [
          {
            id: `h-${Date.now()}`,
            action: `Task created and assigned to ${getMemberById(payload.assigneeId)?.name || 'team member'}`,
            actor: user?.name || 'Owner',
            timestamp: new Date().toISOString(),
          },
        ],
      }
      setTasks((prev) => [newTask, ...prev])
      pushActivity('created compliance task', newTask.title, newTask.id)
      pushNotification({
        type: 'assignment',
        title: `New task assigned: ${newTask.title}`,
        message: `Assigned to ${getMemberById(newTask.assigneeId)?.name || 'member'} · Due ${newTask.dueDate}`,
        taskId: newTask.id,
      })
      return newTask
    },
    [tasks, activeWorkspaceId, user, getMemberById, pushActivity, pushNotification]
  )

  const updateTask = useCallback(
    (id, updates, historyMessage) => {
      let updatedTitle = ''
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task
          updatedTitle = updates.title || task.title
          const history = historyMessage
            ? [
                ...task.history,
                {
                  id: `h-${Date.now()}`,
                  action: historyMessage,
                  actor: user?.name || 'Team Member',
                  timestamp: new Date().toISOString(),
                },
              ]
            : task.history
          return {
            ...task,
            ...updates,
            updatedAt: new Date().toISOString(),
            history,
          }
        })
      )
      if (historyMessage) {
        pushActivity('updated', updatedTitle || id, id)
      }
    },
    [user, pushActivity]
  )

  const deleteTask = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      if (target) pushActivity('deleted task', target.title, null)
    },
    [tasks, pushActivity]
  )

  const bulkUpdateTaskStatus = useCallback(
    (ids, status) => {
      const idSet = new Set(ids)
      setTasks((prev) =>
        prev.map((task) => {
          if (!idSet.has(task.id)) return task
          return {
            ...task,
            status,
            approvalStatus:
              status === 'Completed' ? APPROVAL_STATUSES.APPROVED : task.approvalStatus,
            updatedAt: new Date().toISOString(),
            history: [
              ...task.history,
              {
                id: `h-${Date.now()}-${task.id}`,
                action: `Bulk status updated to ${status}`,
                actor: user?.name || 'Owner',
                timestamp: new Date().toISOString(),
              },
            ],
          }
        })
      )
      pushActivity(`bulk updated ${ids.length} task(s) to`, status)
    },
    [user, pushActivity]
  )

  const bulkDeleteTasks = useCallback(
    (ids) => {
      const idSet = new Set(ids)
      setTasks((prev) => prev.filter((t) => !idSet.has(t.id)))
      pushActivity('bulk deleted', `${ids.length} task(s)`)
    },
    [pushActivity]
  )

  const addTaskComment = useCallback(
    (id, text) => {
      const clean = text.trim()
      if (!clean) return
      const target = tasks.find((t) => t.id === id)
      const comment = {
        id: `cmt-${Date.now()}`,
        authorId: user?.id || 'usr-owner-1',
        text: clean,
        createdAt: new Date().toISOString(),
      }
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                updatedAt: new Date().toISOString(),
                comments: [...task.comments, comment],
                history: [
                  ...task.history,
                  {
                    id: `h-${Date.now()}`,
                    action: 'Added a comment',
                    actor: user?.name || 'Team Member',
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : task
        )
      )
      if (target) pushActivity('commented on', target.title, id)
    },
    [tasks, user, pushActivity]
  )

  const addTaskAttachment = useCallback(
    (id, fileMeta) => {
      const target = tasks.find((t) => t.id === id)
      const attachment = {
        id: `att-${Date.now()}`,
        name: fileMeta.name,
        size: fileMeta.size,
        uploadedBy: user?.name || 'Team Member',
        uploadedAt: new Date().toISOString(),
      }
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                updatedAt: new Date().toISOString(),
                attachments: [...task.attachments, attachment],
                history: [
                  ...task.history,
                  {
                    id: `h-${Date.now()}`,
                    action: `Uploaded ${attachment.name}`,
                    actor: user?.name || 'Team Member',
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : task
        )
      )
      if (target) pushActivity(`uploaded ${attachment.name} to`, target.title, id)
    },
    [tasks, user, pushActivity]
  )

  const removeTaskAttachment = useCallback(
    (taskId, attachmentId) => {
      let removedName = ''
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task
          const match = task.attachments.find((a) => a.id === attachmentId)
          if (match) removedName = match.name
          return {
            ...task,
            updatedAt: new Date().toISOString(),
            attachments: task.attachments.filter((a) => a.id !== attachmentId),
            history: [
              ...task.history,
              {
                id: `h-${Date.now()}`,
                action: `Removed attachment ${match?.name || ''}`.trim(),
                actor: user?.name || 'Team Member',
                timestamp: new Date().toISOString(),
              },
            ],
          }
        })
      )
      if (removedName) pushActivity('removed attachment', removedName, taskId)
    },
    [user, pushActivity]
  )

  const approveTask = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id)
      updateTask(
        id,
        { status: 'Completed', approvalStatus: APPROVAL_STATUSES.APPROVED },
        'Approved submission and marked Completed'
      )
      if (target) {
        pushNotification({
          type: 'completed',
          title: `Task approved: ${target.title}`,
          message: `${user?.name || 'Owner'} approved evidence and closed ${target.id}.`,
          taskId: id,
        })
      }
    },
    [tasks, updateTask, pushNotification, user]
  )

  const requestTaskChanges = useCallback(
    (id, note = 'Changes requested by reviewer') => {
      const target = tasks.find((t) => t.id === id)
      updateTask(
        id,
        { status: 'In Progress', approvalStatus: APPROVAL_STATUSES.CHANGES_REQUESTED },
        note
      )
      if (target) {
        pushNotification({
          type: 'approval',
          title: `Changes requested: ${target.title}`,
          message: note,
          taskId: id,
        })
      }
    },
    [tasks, updateTask, pushNotification]
  )

  const createRule = useCallback(
    (payload) => {
      const rule = {
        ...payload,
        id: `rule-${Date.now()}`,
        code: payload.code.trim().toUpperCase(),
        updatedAt: new Date().toISOString().slice(0, 10),
      }
      setRules((prev) => [rule, ...prev])
      pushActivity('added compliance rule', `${rule.code} — ${rule.title}`)
      return rule
    },
    [pushActivity]
  )

  const updateRule = useCallback(
    (id, updates) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, ...updates, code: (updates.code || r.code).toUpperCase(), updatedAt: new Date().toISOString().slice(0, 10) }
            : r
        )
      )
      pushActivity('updated compliance rule', updates.title || id)
    },
    [pushActivity]
  )

  const deleteRule = useCallback(
    (id) => {
      const target = rules.find((r) => r.id === id)
      setRules((prev) => prev.filter((r) => r.id !== id))
      if (target) pushActivity('removed rule', target.code)
    },
    [rules, pushActivity]
  )

  const inviteMember = useCallback(
    (payload) => {
      const palette = ['#426BCE', '#2E8B64', '#6F58AC', '#347A94', '#C68221', '#647082']
      const member = {
        id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        role: payload.role || ROLES.STAFF,
        title: payload.title?.trim() || (payload.role === ROLES.OWNER ? 'Compliance Lead' : 'Team Member'),
        department: payload.department.trim(),
        status: 'Invited',
        joinedAt: new Date().toISOString().slice(0, 10),
        lastActiveAt: null,
        avatarColor: palette[team.length % palette.length],
        permissions:
          payload.role === ROLES.OWNER
            ? ['All Workspace Access', 'Approve Filings', 'Manage Rules', 'Manage Team']
            : ['Assigned Tasks', 'Upload Evidence', 'AI Assistant'],
      }
      setTeam((prev) => [...prev, member])
      pushActivity('invited', `${member.name} (${member.role})`)
      return member
    },
    [team.length, pushActivity]
  )

  const updateMemberRole = useCallback(
    (memberId, role) => {
      const target = team.find((m) => m.id === memberId)
      setTeam((prev) =>
        prev.map((m) =>
          m.id === memberId
            ? {
                ...m,
                role,
                permissions:
                  role === ROLES.OWNER
                    ? ['All Workspace Access', 'Approve Filings', 'Manage Rules', 'Manage Team']
                    : ['Assigned Tasks', 'Upload Evidence', 'AI Assistant'],
              }
            : m
        )
      )
      if (target) pushActivity(`changed role for ${target.name} to`, role)
    },
    [team, pushActivity]
  )

  const resendMemberInvite = useCallback(
    (memberId) => {
      const target = team.find((m) => m.id === memberId)
      if (!target) return
      pushActivity('resent invitation to', target.email)
    },
    [team, pushActivity]
  )

  const removeMember = useCallback(
    (memberId) => {
      const target = team.find((m) => m.id === memberId)
      if (!target) return
      setTeam((prev) => prev.filter((m) => m.id !== memberId))
      pushActivity('removed team member', target.name)
    },
    [team, pushActivity]
  )

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setActiveWorkspaceId(MOCK_WORKSPACES[0].id)
    setTasks(MOCK_TASKS)
    setRules(MOCK_RULES)
    setTeam(MOCK_TEAM)
    setNotifications(MOCK_NOTIFICATIONS)
    setActivity(MOCK_ACTIVITY)
    setConversations(MOCK_CONVERSATIONS)
    setCompanySettings(MOCK_COMPANY_SETTINGS)
    setNotificationPrefs(MOCK_NOTIFICATION_PREFS)
  }, [])

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const createConversation = useCallback((title = 'New compliance question') => {
    const conv = {
      id: `conv-${Date.now()}`,
      title,
      updatedAt: new Date().toISOString(),
      messages: [],
    }
    setConversations((prev) => [conv, ...prev])
    return conv
  }, [])

  const appendConversationMessage = useCallback((conversationId, message, titleOverride) => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              title: titleOverride || conv.title,
              updatedAt: new Date().toISOString(),
              messages: [...conv.messages, message],
            }
          : conv
      )
    )
  }, [])

  const deleteConversation = useCallback((conversationId) => {
    setConversations((prev) => prev.filter((c) => c.id !== conversationId))
  }, [])

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  )

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      setActiveWorkspaceId,
      tasks: workspaceTasks,
      allTasks: tasks,
      visibleTasks,
      rules,
      team,
      notifications,
      unreadCount,
      activity,
      monthlyTrends,
      conversations,
      companySettings,
      setCompanySettings,
      notificationPrefs,
      setNotificationPrefs,
      getMemberById,
      createTask,
      updateTask,
      deleteTask,
      bulkUpdateTaskStatus,
      bulkDeleteTasks,
      addTaskComment,
      addTaskAttachment,
      removeTaskAttachment,
      approveTask,
      requestTaskChanges,
      createRule,
      updateRule,
      deleteRule,
      inviteMember,
      updateMemberRole,
      resendMemberInvite,
      removeMember,
      markNotificationRead,
      markAllNotificationsRead,
      createConversation,
      appendConversationMessage,
      deleteConversation,
      resetDemoData,
    }),
    [
      workspaces,
      activeWorkspace,
      workspaceTasks,
      tasks,
      visibleTasks,
      rules,
      team,
      notifications,
      unreadCount,
      activity,
      monthlyTrends,
      conversations,
      companySettings,
      notificationPrefs,
      getMemberById,
      createTask,
      updateTask,
      deleteTask,
      bulkUpdateTaskStatus,
      bulkDeleteTasks,
      addTaskComment,
      addTaskAttachment,
      removeTaskAttachment,
      approveTask,
      requestTaskChanges,
      createRule,
      updateRule,
      deleteRule,
      inviteMember,
      updateMemberRole,
      resendMemberInvite,
      removeMember,
      markNotificationRead,
      markAllNotificationsRead,
      createConversation,
      appendConversationMessage,
      deleteConversation,
      resetDemoData,
    ]
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
