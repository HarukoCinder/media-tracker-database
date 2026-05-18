import { useEffect, useState } from "react";
import { api } from "../api";

// Formats ratings so report values display consistently.
function formatRating(value) {
  const rating = Number(value);
  return Number.isFinite(rating) ? rating.toFixed(2) : "-";
}

// Shows the reports available from the reporting API routes.
export default function ReportsTab({ showMsg }) {
  const [ratings, setRatings] = useState([]);
  const [mediaOptions, setMediaOptions] = useState([]);
  const [selectedMediaId, setSelectedMediaId] = useState("");
  const [mediaReviewReport, setMediaReviewReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mediaReportLoading, setMediaReportLoading] = useState(false);

  useEffect(() => {
    // Loads the default report data when the tab first opens.
    async function loadReports() {
      try {
        setLoading(true);
        const [ratingsData, mediaData] = await Promise.all([
          api.getAverageRatingsReport(),
          api.getReportMediaList(),
        ]);
        setRatings(ratingsData);
        setMediaOptions(mediaData);
      } catch (err) {
        showMsg(err.message, true);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, [showMsg]);

  // Loads the detailed review report for the selected media item.
  async function handleMediaChange(e) {
    const mediaId = e.target.value;
    setSelectedMediaId(mediaId);

    if (!mediaId) {
      setMediaReviewReport(null);
      return;
    }

    try {
      setMediaReportLoading(true);
      const data = await api.getMediaReviewsReport(mediaId);
      setMediaReviewReport(data);
    } catch (err) {
      showMsg(err.message, true);
    } finally {
      setMediaReportLoading(false);
    }
  }

  const highestAverage = ratings.reduce((max, item) => {
    const rating = Number(item.avg_rating);
    return Number.isFinite(rating) && rating > max ? rating : max;
  }, 0);

  return (
    <div>
      <div className="form-section">
        <h3>Average Ratings Report</h3>
        <p className="report-subtext">
          Average review ratings for each media, with review counts for context.
        </p>
      </div>

      {loading ? (
        <div className="form-section">Loading report...</div>
      ) : ratings.length === 0 ? (
        <div className="form-section">No reviewed media yet.</div>
      ) : (
        <>
          <div className="report-chart">
            {ratings.map((item) => {
              const avgRating = Number(item.avg_rating);
              const width =
                highestAverage > 0 ? `${(avgRating / highestAverage) * 100}%` : "0%";

              return (
                <div className="report-bar-row" key={item.media_ID}>
                  <div className="report-bar-label">
                    <strong>{item.title}</strong>
                    <span>{item.media_type}</span>
                  </div>
                  <div className="report-bar-track">
                    <div className="report-bar-fill" style={{ width }} />
                  </div>
                  <strong className="report-score">
                    {formatRating(item.avg_rating)} avg · {item.total_reviews} reviews
                  </strong>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="form-section report-section">
        <h3>Media Reviews Report</h3>
        <p className="report-subtext">
          Select one media item to view its review summary and individual reviews.
        </p>

        <select
          className="report-select"
          value={selectedMediaId}
          onChange={handleMediaChange}
        >
          <option value="">Select media</option>
          {mediaOptions.map((item) => (
            <option key={item.media_ID} value={item.media_ID}>
              {item.title} ({item.media_type})
            </option>
          ))}
        </select>
      </div>

      {mediaReportLoading && (
        <div className="form-section">Loading media report...</div>
      )}

      {!mediaReportLoading && mediaReviewReport?.stats && (
        <>
          <div className="report-summary">
            <div>
              <span>Media</span>
              <strong>{mediaReviewReport.stats.title}</strong>
            </div>
            <div>
              <span>Type</span>
              <strong>{mediaReviewReport.stats.media_type}</strong>
            </div>
            <div>
              <span>Reviews</span>
              <strong>{mediaReviewReport.stats.total_reviews}</strong>
            </div>
            <div>
              <span>Average</span>
              <strong>{formatRating(mediaReviewReport.stats.avg_rating)}</strong>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Review</th>
                <th>Reviewer</th>
                <th>Rating</th>
                <th>Likes</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {mediaReviewReport.reviews.map((review) => (
                <tr key={review.Review_ID}>
                  <td>{review.review_title || "-"}</td>
                  <td>{review.reviewer}</td>
                  <td>{review.rating}</td>
                  <td>{review.likes}</td>
                  <td>{review.comment || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {!mediaReportLoading &&
        selectedMediaId &&
        mediaReviewReport &&
        !mediaReviewReport.stats && (
          <div className="form-section">No reviews found for this media.</div>
        )}
    </div>
  );
}
