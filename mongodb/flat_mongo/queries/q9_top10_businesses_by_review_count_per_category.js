db.business.aggregate([
    {
        $match: {
            categories: { $ne: null }
        }
    },
    {
        $addFields: {
            category_array: {
                $map: {
                    input: { $split: ["$categories", ","] },
                    as: "category",
                    in: { $trim: { input: "$$category" } }
                }
            }
        }
    },
    {
        $unwind: "$category_array"
    },
    {
        $sort: {
            category_array: 1,
            review_count: -1
        }
    },
    {
        $group: {
            _id: "$category_array",
            top_businesses: {
                $push: {
                    business_id: "$business_id",
                    name: "$name",
                    city: "$city",
                    state: "$state",
                    stars: "$stars",
                    review_count: "$review_count"
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            category: "$_id",
            top_10_businesses: {
                $slice: ["$top_businesses", 10]
            }
        }
    }
]);