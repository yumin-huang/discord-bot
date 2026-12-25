-- Discord 社群機器人的資料表（MariaDB）

CREATE DATABASE IF NOT EXISTS discord CHARACTER SET utf8mb4;
USE discord;

-- 等級
CREATE TABLE IF NOT EXISTS users (
    user_id          VARCHAR(20) NOT NULL PRIMARY KEY,
    user_name        VARCHAR(32) NOT NULL,
    tier             TINYINT UNSIGNED NOT NULL DEFAULT 0,   -- 溢位，0 到 8
    level            TINYINT UNSIGNED NOT NULL DEFAULT 1,   -- 1 到 100
    experience       INT UNSIGNED NOT NULL DEFAULT 0,       -- 目前等級內的經驗值
    total_experience BIGINT UNSIGNED NOT NULL DEFAULT 0,
    rev              INT UNSIGNED NOT NULL DEFAULT 0        -- 每次更新加 1，避免同時寫入時互相蓋掉
);

-- 發言與語音時間統計
CREATE TABLE IF NOT EXISTS user_statistics (
    user_id       VARCHAR(20) NOT NULL PRIMARY KEY,
    messages_sent INT UNSIGNED NOT NULL DEFAULT 0,
    voice_time    INT UNSIGNED NOT NULL DEFAULT 0           -- 分鐘
);

-- 語音狀態，每分鐘計算經驗值時使用
CREATE TABLE IF NOT EXISTS voice_state (
    user_id     VARCHAR(20) NOT NULL PRIMARY KEY,
    channel_id  VARCHAR(20) NULL,
    status      ENUM('join', 'leave') NOT NULL,
    join_time   DATETIME NULL,
    last_seen   DATETIME NOT NULL,
    is_muted    BOOLEAN NOT NULL DEFAULT 0,
    is_deaf     BOOLEAN NOT NULL DEFAULT 0,
    is_media    BOOLEAN NOT NULL DEFAULT 0,                 -- 直播或開鏡頭
    last_bucket INT UNSIGNED NOT NULL DEFAULT 0,            -- 上次計算的那一分鐘
    day_start   INT UNSIGNED NOT NULL DEFAULT 0,            -- 當天 0 點，用來重置每日上限
    xp_today    INT UNSIGNED NOT NULL DEFAULT 0
);

-- 每日簽到
CREATE TABLE IF NOT EXISTS checkins (
    user_id        VARCHAR(20) NOT NULL PRIMARY KEY,
    total_checkins INT UNSIGNED NOT NULL DEFAULT 0,
    streak         INT UNSIGNED NOT NULL DEFAULT 0,
    last_checkin   DATE NOT NULL,
    missed         DATE NULL                                -- 上次補簽的日期
);

-- 兌換碼，大小寫不同視為不同的碼
CREATE TABLE IF NOT EXISTS redeem_codes (
    code            CHAR(15) COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
    code_type       ENUM('single_use', 'multi_use') NOT NULL,
    type            ENUM('experience', 'level') NOT NULL,
    amount          INT NOT NULL,
    user_groups     VARCHAR(20) NULL,                       -- 限定的身分組，NULL 是不限
    creation_time   DATETIME NOT NULL,
    expiration_time DATETIME NULL,
    use_count       INT UNSIGNED NOT NULL DEFAULT 0,
    status          BOOLEAN NOT NULL DEFAULT 1              -- 0 是停用
);

CREATE TABLE IF NOT EXISTS code_activations (
    code            CHAR(15) COLLATE utf8mb4_bin NOT NULL,
    user_id         VARCHAR(20) NOT NULL,
    activation_time DATETIME NOT NULL,
    PRIMARY KEY (code, user_id)
);
