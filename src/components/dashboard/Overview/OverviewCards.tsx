import {
    UnorderedListOutlined,
    ApartmentOutlined,
    FileTextOutlined,
    TeamOutlined,
} from "@ant-design/icons";

export default function OverviewCards() {
    const cardData = [
        {
            title: "TOTAL CATEGORY",
            value: "8",
            icon: <UnorderedListOutlined />,
            trend: "↑ 18%",
            trendText: "vs last month",
        },
        {
            title: "TOTAL SUB CATEGORY",
            value: "16",
            icon: <ApartmentOutlined />,
            trend: "↑ 8%",
            trendText: "vs last month",
        },
        {
            title: "TOTAL USER QUERIES",
            value: "26",
            icon: <FileTextOutlined />,
            trend: "↑ 3 this week",
            trendText: "",
        },
        {
            title: "TOTAL USERS",
            value: "26",
            icon: <TeamOutlined />,
            trend: "↑ 3 this week",
            trendText: "",
        },
    ];

    return (
        <>
            {cardData.map((card, index) => (
                <div
                    key={index}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex flex-col justify-between h-44 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
                >
                    {/* Top Row */}
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">
                                {card.title}
                            </span>
                            <span className="text-[38px] font-bold text-slate-900 leading-none mt-2 block">
                                {card.value}
                            </span>
                        </div>
                        {/* Icon Container */}
                        <div className="w-12 h-12 rounded-full bg-secondary/10 text-xl text-secondary flex items-center justify-center shrink-0">
                            {card.icon}
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="flex items-center mt-auto">
                        <span className="bg-[#E6F7ED] text-[#10B981] px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide flex items-center gap-0.5">
                            {card.trend}
                        </span>
                        {card.trendText && (
                            <span className="text-slate-400 text-sm ml-2 font-medium">
                                {card.trendText}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </>
    );
}
