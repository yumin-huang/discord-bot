const { Events } = require('discord.js')
const { query } = require('../../database')
const config = require('../../../config.json')

function toBoolInt(v) { return v ? 1 : 0 }
function nowSec() { return Math.floor(Date.now() / 1000) }
function bucketStartSec(tSec) { return Math.floor(tSec / 60) * 60 }

function taipeiDayStartBucket(tSec) {
  const d = new Date(tSec * 1000)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei',
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(d).reduce((acc, p) => (acc[p.type] = p.value, acc), {})

  const y = Number(parts.year), m = Number(parts.month), day = Number(parts.day)
  const utcMs = Date.UTC(y, m - 1, day, 0, 0, 0) - 8 * 3600 * 1000
  return bucketStartSec(Math.floor(utcMs / 1000))
}

function getFlags(state) {
  return {
    isMuted: toBoolInt(state.selfMute || state.serverMute),
    isDeaf: toBoolInt(state.selfDeaf || state.serverDeaf),
    isMedia: toBoolInt(state.streaming || state.selfVideo),
  }
}

class VoiceSession {
  constructor(userId, channelId, state = {}, isBooster = false) {
    this.userId = userId
    this.channelId = channelId
    this.isBooster = !!isBooster
    this.updateFlags(state)
  }
  updateFlags(state = {}) {
    this.isMuted = !!(state.selfMute || state.serverMute)
    this.isDeaf = !!(state.selfDeaf || state.serverDeaf)
    this.isMedia = !!(state.streaming || state.selfVideo)
  }
}

const VoiceSessions = new Map()   // userId -> VoiceSession
const VoiceConnected = new Map()  // channelId -> Set(userId)
const PendingExp = new Map()      // userId -> int

function addPending(userId, amount) {
  if (!amount || amount <= 0) return
  PendingExp.set(userId, (PendingExp.get(userId) || 0) + amount)
}

async function upsertVoiceState({ userId, channelId, status, isMuted, isDeaf, isMedia }) {
  await query(
    `
    INSERT INTO voice_state
      (user_id, channel_id, status, join_time, last_seen, is_muted, is_deaf, is_media)
    VALUES
      (?, ?, ?, IF(?='join', NOW(), NULL), NOW(), ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      channel_id = VALUES(channel_id),
      status = VALUES(status),
      join_time = IF(VALUES(status)='join', VALUES(join_time), join_time),
      last_seen = NOW(),
      is_muted = VALUES(is_muted),
      is_deaf = VALUES(is_deaf),
      is_media = VALUES(is_media)
    `,
    [userId, channelId, status, status, isMuted, isDeaf, isMedia]
  )
}

module.exports = {
  name: Events.VoiceStateUpdate,
  execute: async (oldState, newState) => {
    const member = newState.member ?? oldState.member
    if (!member) return
    if (member.user.bot || member.user.system) return

    const userId = member.user.id

    const newChannelID =
      newState.channelId === config.channel.afkVoice ? null : newState.channelId
    const oldChannelID =
      oldState.channelId === config.channel.afkVoice ? null : oldState.channelId

    const newIn = !!newChannelID
    const oldIn = !!oldChannelID

    const { isMuted, isDeaf, isMedia } = getFlags(newState)
    const isBooster = member.roles?.cache?.has(config.role.booster) ?? false

    // join
    if (!oldIn && newIn) {
      let set = VoiceConnected.get(newChannelID)
      if (!set) VoiceConnected.set(newChannelID, (set = new Set()))
      set.add(userId)

      VoiceSessions.set(userId, new VoiceSession(userId, newChannelID, newState, isBooster))

      await upsertVoiceState({ userId, channelId: newChannelID, status: 'join', isMuted, isDeaf, isMedia })
      return
    }

    // leave
    if (oldIn && !newIn) {
      const set = VoiceConnected.get(oldChannelID)
      if (set) {
        set.delete(userId)
        if (set.size === 0) VoiceConnected.delete(oldChannelID)
      }
      VoiceSessions.delete(userId)

      await upsertVoiceState({ userId, channelId: null, status: 'leave', isMuted, isDeaf, isMedia })
      return
    }

    // still in VC (move / flags)
    if (oldIn && newIn) {
      let session = VoiceSessions.get(userId)
      if (!session) {
        session = new VoiceSession(userId, newChannelID, newState, isBooster)
        VoiceSessions.set(userId, session)
      } else {
        session.isBooster = isBooster
        session.updateFlags(newState)
      }

      // move
      if (oldChannelID !== newChannelID) {
        const oldSet = VoiceConnected.get(oldChannelID)
        if (oldSet) {
          oldSet.delete(userId)
          if (oldSet.size === 0) VoiceConnected.delete(oldChannelID)
        }

        let newSet = VoiceConnected.get(newChannelID)
        if (!newSet) VoiceConnected.set(newChannelID, (newSet = new Set()))
        newSet.add(userId)

        session.channelId = newChannelID
      }

      await upsertVoiceState({ userId, channelId: newChannelID, status: 'join', isMuted, isDeaf, isMedia })
    }
  },

  _internals: {
    VoiceSession,
    VoiceSessions,
    VoiceConnected,
    PendingExp,
    addPending,
    taipeiDayStartBucket,
    bucketStartSec,
    nowSec
  }
}
