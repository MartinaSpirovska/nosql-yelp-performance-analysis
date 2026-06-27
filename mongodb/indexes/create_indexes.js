db.business.createIndex({ city: 1 });
db.business.createIndex({ stars: 1 });
db.business.createIndex({ business_id: 1 });
db.business.createIndex({ review_count: -1 });
db.business.createIndex({ categories: 1 });

db.review.createIndex({ business_id: 1 });
db.review.createIndex({ user_id: 1 });
db.review.createIndex({ date: 1 });
db.review.createIndex({ stars: 1 });
db.review.createIndex({ date: 1, stars: 1 });

db.tip.createIndex({ business_id: 1 });
db.tip.createIndex({ user_id: 1 });

db.checkin.createIndex({ business_id: 1 });