const {ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, AttachmentBuilder} = require('discord.js')
const {query} = require('../../database')
const {createCanvas, Image, loadImage} = require('@napi-rs/canvas')

module.exports = {
    name: 'social-credit',
    description: '增加或減少用戶的信用點數',
    default_member_permissions: PermissionFlagsBits.Administrator,
    type: ApplicationCommandType.ChatInput,

    options: [
        {
            name: "method",
            description: "增加或是減少信用點數",
            type: ApplicationCommandOptionType.String,
            choices: [
                {name: "add", value: "add"},
                {name: "remove",  value: "remove" }
            ],
            required: true
        },
        
        {
            name: "amount",
            description: "信用點數",
            type: ApplicationCommandOptionType.Integer,
            min_value: 1,
            max_value: 150,
            required: true
        },

        {
            name: "user",
            description: "被調整的用戶",
            type: ApplicationCommandOptionType.User,
            required: true
        },

        {
            name: "image",
            description: "是否要附上圖片",
            type: ApplicationCommandOptionType.Boolean
        }
    ],
    execute: async (interaction) => {
		if (!interaction.inGuild()) return
        await interaction.deferReply()

        const method = interaction.options.getString('method')
        const amount = interaction.options.getInteger('amount')
        const user = interaction.options.getUser('user')
        const withImage = interaction.options?.getBoolean('image') || false

        if (user.bot||user.system) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("操作失敗")
                .setDescription(`你不能對此類型的使用者進行此操作!`)
            ]
        })

        const userID = user.id
        let social_credit = (await query('select * from users where user_id = ?', [userID]))[0]?.social_credit || 100
        const old_data = social_credit
        let toChange = amount

        if (method === "add") {
            social_credit = Math.min(150, social_credit + amount);
            toChange = social_credit - old_data;
        }
        if (method === "remove") {
            social_credit = Math.max(0, social_credit - amount);
            toChange = old_data - social_credit;
        }

        let attachment = null
        if (withImage) {
            const canvas = createCanvas(1920, 1080)
            const ctx = canvas.getContext('2d')
            const background = await loadImage(`./resources/assests/img/social_credit_${method}.png`)
            ctx.drawImage(background, 0, 0, canvas.width, canvas.height)

            let singal = method=="add" ? `+${toChange}` : `-${toChange}`

            ctx.font = 'bold 230px Arial'
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.fillText(singal, 944, 450)

            attachment = new AttachmentBuilder(await canvas.encode('png'), { name: 'social_credit.png' })
        }

        await query('insert into users (user_id, user_name, social_credit) values (?, ?, ?) on duplicate key update social_credit = value(social_credit), user_name = value(user_name)', [userID, user.username, social_credit])
        let method_string = method=="add" ? "添加" : "移除"
        let target = userID==interaction.user.id ? "您自己" : `<@${userID}>`
        let embeds = [
            new EmbedBuilder()
            .setColor(0x00DC00)
            .setTitle("操作成功")
            .setDescription(`已成功為您將${target}的社會信用分數${method_string}${toChange}點。`)
            .addFields(
                { 
                    name: '信用點數', 
                    value: old_data === social_credit ? `${social_credit}` : `${old_data} → ${social_credit}`, 
                    inline: true
                },
            )
        ]
        
        if (withImage) {await interaction.editReply({
            embeds,
            files: [attachment]
        })} else {await interaction.editReply({
            embeds
        })}
    }
}