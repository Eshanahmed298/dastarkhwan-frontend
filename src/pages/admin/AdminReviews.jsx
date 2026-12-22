import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.staff.reviews();
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message || 'Could not load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function changeStatus(id, status) {
    try {
      setBusyId(id);
      await api.staff.setReviewStatus(id, status);
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Could not update review.');
    } finally {
      setBusyId('');
    }
  }

  async function deleteReview(id) {
    if (!window.confirm('Are you sure you want to delete this review?')) return;

    try {
      setBusyId(id);
      await api.staff.deleteReview(id);
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Could not delete review.');
    } finally {
      setBusyId('');
    }
  }

  if (loading) return <p>Loading reviews...</p>;

  return (
    <section className="admin-reviews">
      <div className="admin-section-heading">
        <div>
          <h2>Customer Reviews</h2>
          <p>Manage and approve customer feedback.</p>
        </div>
        <button type="button" onClick={loadReviews}>Refresh</button>
      </div>

      {error && <p role="alert">{error}</p>}

      {reviews.length === 0 ? (
        <p>No customer reviews yet.</p>
      ) : (
        <div className="admin-review-list">
          {reviews.map((review) => (
            <article className="admin-review-card" key={review.id}>
              <div>
                <h3>{review.name}</h3>
                <p className="admin-review-stars">
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </p>
                <p>{review.comment}</p>
                <small>
                  {new Date(review.createdAt).toLocaleString()}
                  {' · '}
                  Table: {review.table ?? 'Not specified'}
                </small>
                <p>
                  Status: <strong>{review.status}</strong>
                </p>
              </div>

              <div className="admin-review-actions">
                {review.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => changeStatus(review.id, 'approved')}
                  >
                    Approve
                  </button>
                )}

                {review.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => changeStatus(review.id, 'rejected')}
                  >
                    Reject
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === review.id}
                  onClick={() => deleteReview(review.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}