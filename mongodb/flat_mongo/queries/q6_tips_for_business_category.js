db.business.aggregate([
    {
        $match: {
            categories: /Restaurants/
        }
    },
    {
        $lookup: {
            from: "tip",
            localField: "business_id",
            foreignField: "business_id",
            as: "tips"
        }
    },
    {
        $unwind: "$tips"
    },
    {
        $project: {
            _id: 0,
            business_id: 1,
            business_name: "$name",
            city: 1,
            state: 1,
            categories: 1,
            tip_text: "$tips.text",
            tip_date: "$tips.date",
            user_id: "$tips.user_id",
            compliment_count: "$tips.compliment_count"
        }
    }
]).limit(20);