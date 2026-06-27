db.business.aggregate([
    {
        $match: {
            business_id: "MTSW4McQd7CbVtyjqoe9mw"
        }
    },
    {
        $lookup: {
            from: "review",
            localField: "business_id",
            foreignField: "business_id",
            as: "reviews"
        }
    },
    {
        $project: {
            _id: 0,
            business_id: 1,
            name: 1,
            city: 1,
            stars: 1,
            reviews: {
                review_id: 1,
                user_id: 1,
                stars: 1,
                date: 1,
                text: 1
            }
        }
    }
]);