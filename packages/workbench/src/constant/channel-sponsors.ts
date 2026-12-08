export type ChannelSponsor = {
    id: string;
    name: string;
    description: string;
    baseUrl: string;
    website: string;
    logo?: string;
};

export const channelSponsors: ChannelSponsor[] = [
    { id: "chongplus", name: "chongplus", description: "", baseUrl: "https://ai.chongplus.plus", website: "https://chongplus.plus" },
];
