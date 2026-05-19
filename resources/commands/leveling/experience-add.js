const {ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits} = require('discord.js')
const {query} = require('../../database')
const {Role, Level} = require('../../utils/utils')

module.exports = {
    name: 'experience-add',
    description: '增加經驗值或等級',
    type: ApplicationCommandType.ChatInput,
    devs_only: true,
    options: [
        {
            name: 'type',
            description: '增加經驗值或是等級',
            type: ApplicationCommandOptionType.String,
            choices: [
                {name: 'level', value: 'level'},
                {name: 'experience', value: 'experience'}
            ],
            required: true
        },

        {
            name: 'amount',
            description: '增加的數量',
            type: ApplicationCommandOptionType.Integer,
            min_value: 1,
            required: true
        },
        
        {
            name: 'user',
            description: '使用者',
            type: ApplicationCommandOptionType.User
        }

    ],
    execute: async (interaction) => {
        if (!interaction.inGuild()) return
        await interaction.deferReply()

        const guild = interaction.guild
        const amount = interaction.options.getInteger('amount')
        const type = interaction.options.getString('type')
        const user = interaction.options?.getUser('user') || interaction.user
        
        if (user.bot||user.system) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("增加失敗")
                .setDescription(`你不能對此類型的使用者進行此操作!`)
            ]
        })

        if (!user) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("增加失敗")
                .setDescription(`用戶不存在。`)
            ]
        })

        if (type==="experience") {
            Level.add(user, amount, true)
        }

        if (type==="level") {
            for (let i=userData.level;i<userData.level+amount;i++) {
                userData.total_experience += Level.required(i)
            }
            userData.level+=amount
        }

    }
}