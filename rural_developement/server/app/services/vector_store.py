import chromadb
from chromadb.config import Settings as ChromaSettings
from app.core.config import settings

class VectorStore:
    def __init__(self):
        self.client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIRECTORY
        )
        self.collection = self.client.get_or_create_collection(
            name="rural_dev_docs"
        )

    def add_documents(self, documents, metadatas, ids):
        """
        Add documents to the vector store.
        """
        self.collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )

    def query(self, query_text: str, n_results: int = 3):
        """
        Search for relevant context.
        """
        results = self.collection.query(
            query_texts=[query_text],
            n_results=n_results
        )
        return results

vector_store = VectorStore()
