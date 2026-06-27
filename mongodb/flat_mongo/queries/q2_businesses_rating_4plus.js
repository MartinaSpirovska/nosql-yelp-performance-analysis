db.business.find(
    {
        stars: { $gte: 4 }
    },
    {
        _id: 0,
        business_id: 1,
        name: 1,
        city: 1,
        state: 1,
        stars: 1,
        review_count: 1
    }
).limit(20);