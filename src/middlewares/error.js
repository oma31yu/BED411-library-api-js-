export function notFound(req, res, next) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  // Seminar 9: алдаанд status байвал (жишээ нь 400) түүнийг ашиглана
  res.status(err.status || 500).json({ message: err.message });
}