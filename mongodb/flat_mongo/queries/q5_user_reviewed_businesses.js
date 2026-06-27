db.review.aggregate([
    {
        $match: {
            user_id: "mh_-eMZ6K5RLWhZyISBhwA"
        }
    },
    {
        $lookup: {
            from: "business",
            localField: "business_id",
            foreignField: "business_id",
            as: "business"
        }
    },
    {
        $unwind: "$business"
    },
    {
        $project: {
            _id: 0,
            user_id: 1,
            review_id: 1,
            review_stars: "$stars",
            review_date: "$date",
            business_id: 1,
            business_name: "$business.name",
            city: "$business.city",
            state: "$business.state",
            business_stars: "$business.stars",
            categories: "$business.categories"
        }
    }
]).limit(20);