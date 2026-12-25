const voiceModule = require('./voice-xp') // 改成你的實際相對路徑
const { VoiceSession, VoiceSessions, VoiceConnected, PendingExp, addPending, taipeiDayStartBucket, bucketStartSec, nowSec } = voiceModule._internals

const { query } = require('../../database')
const client = require('../../../main')
const config = require('../../../config.json')
const { Level } = require('../../utils/utils')

let started = false

function partyBonus(count) {
  if (count >= 5) return 0.25
  if (count === 4) return 0.2
  if (count === 3) return 0.1
  return 0
}

function isNightOwl(tSec) {
  const d = new Date(tSec * 1000)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei',
    hourCycle: 'h23', // hour12: false 在部分 Node.js 版本會把 0 點寫成 24
    hour: '2-digit'
  }).formatToParts(d).reduce((acc, p) => (acc[p.type] = p.value, acc), {})
  const h = Number(parts.hour)
  return h >= 0 && h < 5
}

function isWeekend(tSec) {
  const d = new Date(tSec * 1000)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei',
    weekday: 'short'
  }).formatToParts(d).reduce((acc, p) => (acc[p.type] = p.value, acc), {})
  return parts.weekday === 'Sat' || parts.weekday === 'Sun'
}

async function batchUpdateVoiceState(rows) {
  if (rows.length === 0) return

  const ids = rows.map(r => r.userId)
  const lastBucketCase = rows.map(() => `WHEN ? THEN ?`).join(' ')
  const xpTodayCase = rows.map(() => `WHEN ? THEN ?`).join(' ')
  const dayStartCase = rows.map(() => `WHEN ? THEN ?`).join(' ')

  const params = []
  for (const r of rows) params.push(r.userId, r.lastBucket)
  for (const r of rows) params.push(r.userId, r.xpToday)
  for (const r of rows) params.push(r.userId, r.dayStart)
  params.push(...ids)

  await query(
    `
    UPDATE voice_state
    SET
      last_bucket = CASE user_id ${lastBucketCase} ELSE last_bucket END,
      xp_today    = CASE user_id ${xpTodayCase} ELSE xp_today END,
      day_start   = CASE user_id ${dayStartCase} ELSE day_start END,
      last_seen   = NOW()
    WHERE user_id IN (${ids.map(() => '?').join(',')})
    `,
    params
  )
}

async function recoverVoiceStateFromDiscord() {
  const guild = client.guilds.cache.get(config.guildID) || (await client.guilds.fetch(config.guildID))
  const active = new Set()

  VoiceSessions.clear()
  VoiceConnected.clear()

  for (const [, channel] of guild.channels.cache) {
    if (!channel) continue
    // discord.js v14: voice channel types
    if (channel.type !== 2) continue
    if (channel.id === config.channel.afkVoice) continue

    for (const [, member] of channel.members) {
      if (member.user.bot || member.user.system) continue

      const userId = member.user.id
      active.add(userId)

      const isBooster = member.roles.cache.has(config.role.booster)
      VoiceSessions.set(userId, new VoiceSession(userId, channel.id, member.voice, isBooster))

      let set = VoiceConnected.get(channel.id)
      if (!set) VoiceConnected.set(channel.id, (set = new Set()))
      set.add(userId)

      const isMuted = (member.voice.selfMute || member.voice.serverMute) ? 1 : 0
      const isDeaf  = (member.voice.selfDeaf || member.voice.serverDeaf) ? 1 : 0
      const isMedia = (member.voice.streaming || member.voice.selfVideo) ? 1 : 0

      await query(
        `
        INSERT INTO voice_state
          (user_id, channel_id, status, join_time, last_seen, is_muted, is_deaf, is_media)
        VALUES
          (?, ?, 'join', NOW(), NOW(), ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          channel_id=VALUES(channel_id),
          status='join',
          last_seen=NOW(),
          is_muted=VALUES(is_muted),
          is_deaf=VALUES(is_deaf),
          is_media=VALUES(is_media)
        `,
        [userId, channel.id, isMuted, isDeaf, isMedia]
      )
    }
  }

  const joinRows = await query(`SELECT user_id FROM voice_state WHERE status='join'`)
  for (const row of joinRows) {
    if (!active.has(row.user_id)) {
      await query(
        `UPDATE voice_state SET status='leave', channel_id=NULL, last_seen=NOW() WHERE user_id=?`,
        [row.user_id]
      )
    }
  }
}

async function tickOnce() {
  const now = nowSec()
  const currentBucket = bucketStartSec(now)
  const targetBucket = currentBucket - 60
  const dayStart = taipeiDayStartBucket(now)

  const joinRows = await query(
    `SELECT user_id, channel_id, is_muted, is_deaf, is_media, last_bucket, day_start, xp_today
     FROM voice_state
     WHERE status='join'`
  )

  const updates = []

  for (const row of joinRows) {
    const userId = row.user_id
    const channelId = row.channel_id
    if (!channelId) continue
    if (row.last_bucket >= targetBucket) continue

    // daily reset
    let xpToday = row.xp_today
    let rowDayStart = row.day_start
    if (rowDayStart !== dayStart) {
      rowDayStart = dayStart
      xpToday = 0
    }

    let remain = 3600 - xpToday
    if (remain <= 0) {
      updates.push({ userId, lastBucket: targetBucket, xpToday, dayStart: rowDayStart })
      continue
    }

    const session = VoiceSessions.get(userId)
    const isBooster = session ? session.isBooster : false

    const set = VoiceConnected.get(channelId)
    const memberCount = set ? set.size : 1

    let bonus = 0
    if (isBooster) bonus += 0.2
    if (row.is_media) bonus += 0.1
    if (isNightOwl(targetBucket)) bonus += 0.1
    if (isWeekend(targetBucket)) bonus += 0.1
    bonus += partyBonus(memberCount)

    if (row.is_deaf) {
      updates.push({ userId, lastBucket: targetBucket, xpToday, dayStart: rowDayStart })
      continue
    }

    const debuff = row.is_muted ? 0.3 : 1
    const xpMinute = Math.floor(5 * (1 + bonus) * debuff)
    const granted = Math.min(xpMinute, remain)

    addPending(userId, granted)
    xpToday += granted

    updates.push({ userId, lastBucket: targetBucket, xpToday, dayStart: rowDayStart })

    await query(
      `INSERT INTO user_statistics (user_id, voice_time) VALUES (?, 1)
       ON DUPLICATE KEY UPDATE voice_time = voice_time + 1`,
      [userId]
    )
  }

  await batchUpdateVoiceState(updates)
}

async function flushPendingExp() {
  const entries = Array.from(PendingExp.entries())
  PendingExp.clear()

  for (const [userId, exp] of entries) {
    if (exp <= 0) continue
    const user = await client.users.fetch(userId).catch(() => null)
    if (!user) continue
    await Level.add(user, exp, false)
  }
}

async function startVoiceXpScheduler() {
  if (started) return
  started = true

  await recoverVoiceStateFromDiscord()

  setInterval(() => tickOnce().catch(() => {}), 60_000)
  setInterval(() => flushPendingExp().catch(() => {}), 300_000)
}

module.exports = { startVoiceXpScheduler }
