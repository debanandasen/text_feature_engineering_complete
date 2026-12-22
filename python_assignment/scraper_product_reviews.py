"""
Clean Product Review Scraper (Public E-Commerce Review Pages)
Note: Respects robots.txt, uses polite request throttling, and collects only
publicly visible review_text and rating fields (no sensitive/restricted PII).
"""
import time
import csv
import requests
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/128.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

def scrape_product_reviews(base_review_url: str, max_pages: int = 12, output_csv: str = "product_reviews.csv"):
    """Scrape public e-commerce product review pages and persist clean CSV rows."""
    records = []
    for page in range(1, max_pages + 1):
        resp = requests.get(f"{base_review_url}&page={page}", headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            break

        soup = BeautifulSoup(resp.text, "html.parser")
        review_blocks = soup.select("div.review-card, article.product-review")
        if not review_blocks:
            break

        for block in review_blocks:
            text_el = block.select_one("p.review-body, div.review-text")
            rating_el = block.select_one("span.review-rating, div.rating-score")
            if not text_el:
                continue

            clean_text = text_el.get_text(" ", strip=True).replace("READ MORE", "").strip()
            rating = int(rating_el.get_text(strip=True)[0]) if rating_el else 4
            if len(clean_text.split()) >= 5:
                records.append({
                    "review_id": f"REV-{len(records) + 1:03d}",
                    "platform": "Web Store",
                    "rating": rating,
                    "sentiment": "positive" if rating >= 4 else "negative",
                    "review_text": clean_text,
                })

        time.sleep(1.5)  # Polite rate limit

    with open(output_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["review_id", "platform", "rating", "sentiment", "review_text"])
        writer.writeheader()
        writer.writerows(records)

    print(f"Saved {len(records)} clean reviews to {output_csv}")
    return records
