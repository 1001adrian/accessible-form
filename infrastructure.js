class ServiceRequestRepository {
  save(serviceRequest) {
    throw new Error("Um adaptador de repositório precisa implementar save.");
  }

  findBySubmissionToken(submissionToken) {
    throw new Error("Um adaptador de repositório precisa implementar findBySubmissionToken.");
  }
}

class InMemoryServiceRequestRepository extends ServiceRequestRepository {
  #serviceRequests;

  constructor() {
    super();
    this.#serviceRequests = [];
  }

  save(serviceRequest) {
    const serviceRequests = this.#serviceRequests;
    serviceRequests.push(serviceRequest);
  }

  findBySubmissionToken(submissionToken) {
    const serviceRequests = this.#serviceRequests;
    for (const serviceRequest of serviceRequests) if (serviceRequest.matchesSubmissionToken(submissionToken)) return serviceRequest;
    return null;
  }

  reportCountTo(listener) {
    const serviceRequests = this.#serviceRequests;
    listener.receiveCount(serviceRequests.length);
  }
}

if (typeof module !== "undefined") module.exports = { ServiceRequestRepository, InMemoryServiceRequestRepository };
