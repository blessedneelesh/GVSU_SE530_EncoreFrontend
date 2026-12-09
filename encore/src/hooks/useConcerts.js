import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  createComment,
  createConcert,
  loadConcerts,
  loadConcert,
  loadConcertAttendees,
  loadConcertComments,
  loadConcertLocationWeather,
  loadMyReservations,
  rateConcert,
  reserveConcert,
  resetCreateConcert,
  resetRateConcert,
  resetReservation,
  resetUpdateConcert,
  setConcertGenre,
  setConcertSearch,
  updateConcert,
} from '../redux/concerts/concerts.actions';
import {
  selectConcertDetailError,
  selectConcertDetailStatus,
  selectConcertListError,
  selectConcertListStatus,
  selectConcertSearch,
  selectConcertGenre,
  selectFilteredConcerts,
  selectSelectedConcert,
  selectReservationStatus,
  selectReservationError,
  selectReservation,
  selectCreateStatus,
  selectCreateError,
  selectCreatedConcert,
  selectUpdateStatus,
  selectUpdateError,
  selectUpdatedConcert,
  selectCommentStatus,
  selectCommentError,
  selectCommentsStatus,
  selectCommentsError,
  selectReservations,
  selectReservationsStatus,
  selectReservationsError,
  selectAttendees,
  selectAttendeesStatus,
  selectAttendeesError,
  selectLocationWeather,
  selectLocationWeatherStatus,
  selectLocationWeatherError,
  selectRatingStatus,
  selectRatingError,
} from '../redux/concerts/concerts.selectors';

export function useConcerts(concertId) {
  const dispatch = useAppDispatch();
  const loadReservations = useCallback(() => dispatch(loadMyReservations()), [dispatch]);
  const concerts = useAppSelector(selectFilteredConcerts);
  const search = useAppSelector(selectConcertSearch);
  const genre = useAppSelector(selectConcertGenre);
  const listStatus = useAppSelector(selectConcertListStatus);
  const detailStatus = useAppSelector(selectConcertDetailStatus);
  const listError = useAppSelector(selectConcertListError);
  const detailError = useAppSelector(selectConcertDetailError);
  const selected = useAppSelector(selectSelectedConcert);
  const reservationStatus = useAppSelector(selectReservationStatus);
  const reservationError = useAppSelector(selectReservationError);
  const reservation = useAppSelector(selectReservation);
  const createStatus = useAppSelector(selectCreateStatus);
  const createError = useAppSelector(selectCreateError);
  const createdConcert = useAppSelector(selectCreatedConcert);
  const updateStatus = useAppSelector(selectUpdateStatus);
  const updateError = useAppSelector(selectUpdateError);
  const updatedConcert = useAppSelector(selectUpdatedConcert);
  const commentStatus = useAppSelector(selectCommentStatus);
  const commentError = useAppSelector(selectCommentError);
  const commentsStatus = useAppSelector(selectCommentsStatus);
  const commentsError = useAppSelector(selectCommentsError);
  const reservations = useAppSelector(selectReservations);
  const reservationsStatus = useAppSelector(selectReservationsStatus);
  const reservationsError = useAppSelector(selectReservationsError);
  const attendees = useAppSelector(selectAttendees);
  const attendeesStatus = useAppSelector(selectAttendeesStatus);
  const attendeesError = useAppSelector(selectAttendeesError);
  const locationWeather = useAppSelector(selectLocationWeather);
  const locationWeatherStatus = useAppSelector(selectLocationWeatherStatus);
  const locationWeatherError = useAppSelector(selectLocationWeatherError);
  const ratingStatus = useAppSelector(selectRatingStatus);
  const ratingError = useAppSelector(selectRatingError);

  useEffect(() => {
    if (concertId) {
      dispatch(loadConcert(concertId));
      dispatch(loadConcertComments(concertId));
      dispatch(loadConcertAttendees(concertId));
      dispatch(loadConcertLocationWeather(concertId));
    } else {
      dispatch(loadConcerts());
    }
  }, [concertId, dispatch]);

  return {
    concerts,
    selected,
    search,
    genre,
    listStatus,
    detailStatus,
    listError,
    detailError,
    reservationStatus,
    reservationError,
    reservation,
    createStatus,
    createError,
    createdConcert,
    updateStatus,
    updateError,
    updatedConcert,
    commentStatus,
    commentError,
    commentsStatus,
    commentsError,
    reservations,
    reservationsStatus,
    reservationsError,
    attendees,
    attendeesStatus,
    attendeesError,
    locationWeather,
    locationWeatherStatus,
    locationWeatherError,
    ratingStatus,
    ratingError,
    setSearch: (value) => dispatch(setConcertSearch(value)),
    setGenre: (value) => dispatch(setConcertGenre(value)),
    retry: () => {
      if (concertId) {
        dispatch(loadConcert(concertId));
        dispatch(loadConcertComments(concertId));
        dispatch(loadConcertAttendees(concertId));
        dispatch(loadConcertLocationWeather(concertId));
      } else {
        dispatch(loadConcerts());
      }
    },
    reserve: (reservationDetails) => dispatch(reserveConcert(concertId, reservationDetails)),
    resetReservation: () => dispatch(resetReservation()),
    create: (concert) => dispatch(createConcert(concert)),
    resetCreate: useCallback(() => dispatch(resetCreateConcert()), [dispatch]),
    update: (id, concert) => dispatch(updateConcert(id ?? concertId, concert)),
    resetUpdate: useCallback(() => dispatch(resetUpdateConcert()), [dispatch]),
    rate: useCallback((id, rating) => dispatch(rateConcert(id ?? concertId, rating)), [concertId, dispatch]),
    resetRate: useCallback(() => dispatch(resetRateConcert()), [dispatch]),
    comment: (value) => dispatch(createComment(concertId, value)),
    loadReservations,
  };
}