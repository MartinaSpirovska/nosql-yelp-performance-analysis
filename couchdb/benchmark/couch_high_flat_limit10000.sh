#!/bin/bash
# ============================================================
#  CouchDB Queries — Yelp Dataset
# ============================================================

HOST="http://admin:admin123@localhost:5985"
OUT="results/couch_high_flat_limit10000.txt"
echo "" > $OUT

run_query() {
  local label=$1
  local method=$2
  local url=$3
  local data=$4

  echo "=============================="
  echo "$label"
  echo "=============================="
  echo "" >> $OUT
  echo "==============================" >> $OUT
  echo "$label" >> $OUT
  echo "==============================" >> $OUT

  if [ "$method" = "GET" ]; then
    curl -s -m 300 "$url" -w "\nTime: %{time_total}s\n" | tee -a $OUT
  else
    curl -s -m 300 -X POST "$url" \
      -H "Content-Type: application/json" \
      -d "$data" \
      -w "\nTime: %{time_total}s\n" | tee -a $OUT
  fi

  echo ""
  echo "" >> $OUT
}

# ─────────────────────────────────────────────
#  STEP 0 — Create indexes (run once)
# ─────────────────────────────────────────────
echo "Creating indexes..."

curl -s -X POST "$HOST/yelp_business/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["city"]}, "name": "idx-city"}' > /dev/null

curl -s -X POST "$HOST/yelp_business/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["stars"]}, "name": "idx-stars"}' > /dev/null

curl -s -X POST "$HOST/yelp_business/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["business_id"]}, "name": "idx-business-id"}' > /dev/null

curl -s -X POST "$HOST/yelp_review/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["business_id"]}, "name": "idx-review-business"}' > /dev/null

curl -s -X POST "$HOST/yelp_review/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["user_id"]}, "name": "idx-review-user"}' > /dev/null

curl -s -X POST "$HOST/yelp_tip/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["business_id"]}, "name": "idx-tip-business"}' > /dev/null

curl -s -X POST "$HOST/yelp_checkin/_index" \
  -H "Content-Type: application/json" \
  -d '{"index": {"fields": ["business_id"]}, "name": "idx-checkin-business"}' > /dev/null

echo "Indexes created!"
echo ""

# ─────────────────────────────────────────────
#  Q1 — Simple: businesses in Philadelphia
# ─────────────────────────────────────────────
run_query "Q1: Businesses in Philadelphia" "POST" \
  "$HOST/yelp_business/_find" \
  '{"selector": {"city": "Philadelphia"}, "fields": ["business_id","name","city","state","stars","review_count"], "limit": 10000}'

# ─────────────────────────────────────────────
#  Q2 — Simple: businesses with rating >= 4
# ─────────────────────────────────────────────
run_query "Q2: Businesses with rating >= 4 stars" "POST" \
  "$HOST/yelp_business/_find" \
  '{"selector": {"stars": {"$gte": 4}}, "fields": ["business_id","name","city","state","stars","review_count"], "limit": 10000}'

# ─────────────────────────────────────────────
#  Q3 — Simple: point lookup by business_id
# ─────────────────────────────────────────────
run_query "Q3: Business by ID (point lookup)" "GET" \
  "$HOST/yelp_business/MTSW4McQd7CbVtyjqoe9mw" ""

# ─────────────────────────────────────────────
#  Q4 — Complex: all reviews for a business
#  (2 steps — CouchDB has no native $lookup)
# ─────────────────────────────────────────────
echo "=============================="
echo "Q4: All reviews for business MTSW4McQd7CbVtyjqoe9mw"
echo "=============================="
echo "" >> $OUT
echo "==============================" >> $OUT
echo "Q4: All reviews for business MTSW4McQd7CbVtyjqoe9mw" >> $OUT
echo "==============================" >> $OUT

# Step 1: get the business
curl -s "$HOST/yelp_business/MTSW4McQd7CbVtyjqoe9mw" | tee -a $OUT
echo ""

# Step 2: get its reviews
curl -s -X POST "$HOST/yelp_review/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"business_id": "MTSW4McQd7CbVtyjqoe9mw"}, "fields": ["review_id","user_id","stars","date","text"], "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT
echo "" >> $OUT

# ─────────────────────────────────────────────
#  Q5 — Complex: businesses a user reviewed (2-hop)
# ─────────────────────────────────────────────
echo "=============================="
echo "Q5: All businesses reviewed by user mh_-eMZ6K5RLWhZyISBhwA"
echo "=============================="
echo "" >> $OUT
echo "==============================" >> $OUT
echo "Q5: All businesses reviewed by user mh_-eMZ6K5RLWhZyISBhwA" >> $OUT
echo "==============================" >> $OUT

# Step 1: get reviews by user → extract business_ids
curl -s -X POST "$HOST/yelp_review/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"user_id": "mh_-eMZ6K5RLWhZyISBhwA"}, "fields": ["review_id","business_id","stars","date"], "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT

echo "(Step 2: for each business_id above, fetch from yelp_business/<id>)" | tee -a $OUT
echo "" >> $OUT

# ─────────────────────────────────────────────
#  Q6 — Complex: tips for businesses in Restaurants category
# ─────────────────────────────────────────────
echo "=============================="
echo "Q6: Tips for businesses in Restaurants category"
echo "=============================="
echo "" >> $OUT
echo "==============================" >> $OUT
echo "Q6: Tips for businesses in Restaurants category" >> $OUT
echo "==============================" >> $OUT

# Step 1: get restaurant business IDs
curl -s -X POST "$HOST/yelp_business/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"categories": {"$regex": "Restaurants"}}, "fields": ["business_id","name","city","categories"], "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT

# Step 2: get tips for one of them (use first result's business_id)
echo "(Step 2: fetching tips for a sample restaurant business)" | tee -a $OUT
curl -s -X POST "$HOST/yelp_tip/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"business_id": "MTSW4McQd7CbVtyjqoe9mw"}, "fields": ["text","date","user_id","compliment_count"], "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT
echo "" >> $OUT

# ─────────────────────────────────────────────
#  Q7 — Complex: check-in counts for businesses rated >= 4
# ─────────────────────────────────────────────
echo "=============================="
echo "Q7: Check-in counts for businesses rated >= 4"
echo "=============================="
echo "" >> $OUT
echo "==============================" >> $OUT
echo "Q7: Check-in counts for businesses rated >= 4" >> $OUT
echo "==============================" >> $OUT

# Step 1: get high-rated business IDs
curl -s -X POST "$HOST/yelp_business/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"stars": {"$gte": 4}}, "fields": ["business_id","name","stars"], "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT

# Step 2: get checkins for one of them
echo "(Step 2: fetching checkins for a sample high-rated business)" | tee -a $OUT
curl -s -X POST "$HOST/yelp_checkin/_find" \
  -H "Content-Type: application/json" \
  -d '{"selector": {"business_id": "MTSW4McQd7CbVtyjqoe9mw"}, "limit": 10000}' \
  -w "\nTime: %{time_total}s\n" | tee -a $OUT
echo "" >> $OUT

# ─────────────────────────────────────────────
#  Q8 — Aggregation: avg star rating by city
#  Uses a pre-created map-reduce view
# ─────────────────────────────────────────────
echo "Creating view for Q8..."
curl -s -X PUT "$HOST/yelp_business/_design/stats" \
  -H "Content-Type: application/json" \
  -d '{
    "views": {
      "avg_stars_by_city": {
        "map": "function(doc) { if(doc.city && doc.stars) emit(doc.city, doc.stars); }",
        "reduce": "_stats"
      }
    }
  }' > /dev/null

run_query "Q8: Average star rating grouped by city" "GET" \
  "$HOST/yelp_business/_design/stats/_view/avg_stars_by_city?group=true&limit=10000" ""

# ─────────────────────────────────────────────
#  Q9 — Aggregation: top 10 businesses by review count per category
# ─────────────────────────────────────────────
echo "Creating view for Q9..."
curl -s -X PUT "$HOST/yelp_business/_design/ranking" \
  -H "Content-Type: application/json" \
  -d '{
    "views": {
      "reviews_by_category": {
        "map": "function(doc) { if(doc.categories && doc.review_count) { var cats = doc.categories.split(\", \"); cats.forEach(function(c){ emit(c.trim(), doc.review_count); }); } }",
        "reduce": "_sum"
      }
    }
  }' > /dev/null

run_query "Q9: Top businesses by review count per category" "GET" \
  "$HOST/yelp_business/_design/ranking/_view/reviews_by_category?group=true&limit=10" ""

# ─────────────────────────────────────────────
#  Q10 — Aggregation: reviews per star rating by month/year
# ─────────────────────────────────────────────
echo "Creating view for Q10..."
curl -s -X PUT "$HOST/yelp_review/_design/time_stats" \
  -H "Content-Type: application/json" \
  -d '{
    "views": {
      "reviews_by_month": {
        "map": "function(doc) { if(doc.date && doc.stars) { var d = doc.date.substring(0,7); emit([d, doc.stars], 1); } }",
        "reduce": "_count"
      }
    }
  }' > /dev/null

run_query "Q10: Reviews per star rating by month/year" "GET" \
  "$HOST/yelp_review/_design/time_stats/_view/reviews_by_month?group=true&limit=10000" ""

echo ""
echo "=============================="
echo "ALL DONE — results saved to results/couch_high_flat_limit10000.txt"
echo "=============================="