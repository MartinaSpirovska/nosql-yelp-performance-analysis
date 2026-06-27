db.business.aggregate([
    {
        $match: {
            stars: { $gte: 4 }
        }
    },
    {
        $lookup: {
            from: "checkin",
            localField: "business_id",
            foreignField: "business_id",
            as: "checkin_data"
        }
    },
    {
        $unwind: "$checkin_data"
    },
    {
        $project: {
            _id: 0,
            business_id: 1,
            name: 1,
            city: 1,
            state: 1,
            stars: 1,
            checkin_count: {
                $size: {
                    $split: ["$checkin_data.date", ", "]
                }
            }
        }
    },
    {
        $sort: {
            checkin_count: -1
        }
    }
]).limit(20);