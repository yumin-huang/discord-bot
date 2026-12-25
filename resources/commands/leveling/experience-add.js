const {ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits} = require('discord.js')
const {Level, levelFields} = require('../../utils/utils')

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

        try {
            const { before, after } = await Level.update(user, data => type==="experience" ? Level.addExperience(data, amount) : Level.shiftLevel(data, amount), true)
            const target = user.id === interaction.user.id ? "您" : `<@${user.id}>`
            const type_sentence = type==="experience" ? `${amount.toLocaleString()}點經驗值` : `${amount.toLocaleString()}個等級`
            await interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                    .setColor(0x00DC00)
                    .setTitle("增加成功")
                    .setDescription(`已成功為${target}增加了${type_sentence}。`)
                    .addFields(levelFields(before, after))
                ]
            })
        } catch (error) {
            await interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                    .setColor(0xDC0000)
                    .setTitle("增加失敗")
                    .setDescription(`好像發生了一些錯誤ouo\n${error.message}`)
                ]
            })
        }
    }
}
