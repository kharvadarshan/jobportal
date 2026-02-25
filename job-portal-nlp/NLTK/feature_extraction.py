"""
Feature Extraction Module
Extracts features from text using various NLP techniques
"""

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.decomposition import LatentDirichletAllocation
import re
from typing import List, Dict, Tuple
import logging
from config import *

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FeatureExtractor:
    """
    Extract features from preprocessed text data
    """
    
    def __init__(self):
        """Initialize feature extractor"""
        self.tfidf_vectorizer = None
        self.count_vectorizer = None
        self.lda_model = None
        self.skill_patterns = self._load_skill_patterns()
    
    def _load_skill_patterns(self) -> Dict[str, List[str]]:
        """
        Load common skill patterns for extraction
        
        Returns:
            Dict[str, List[str]]: Dictionary of skill categories and patterns
        """
        return {
            'programming_languages': [
                r'\bpython\b', r'\bjava\b', r'\bjavascript\b', r'\bc\+\+\b', r'\bc#\b',
                r'\bruby\b', r'\bphp\b', r'\bswift\b', r'\bkotlin\b', r'\bgo\b',
                r'\brust\b', r'\btypescript\b', r'\bscala\b', r'\br\b'
            ],
            'frameworks': [
                r'\bdjango\b', r'\bflask\b', r'\breact\b', r'\bangular\b', r'\bvue\b',
                r'\bnode\.?js\b', r'\bspring\b', r'\bexpress\b', r'\blaravel\b',
                r'\btensorflow\b', r'\bpytorch\b', r'\bkeras\b', r'\bfastapi\b'
            ],
            'databases': [
                r'\bmysql\b', r'\bpostgresql\b', r'\bmongodb\b', r'\bredis\b',
                r'\boracle\b', r'\bsqlite\b', r'\bcassandra\b', r'\belasticsearch\b',
                r'\bneo4j\b', r'\bdynamodb\b'
            ],
            'cloud_platforms': [
                r'\baws\b', r'\bazure\b', r'\bgcp\b', r'\bgoogle cloud\b',
                r'\bheroku\b', r'\bdigitalocean\b', r'\bec2\b', r'\bs3\b',
                r'\blambda\b', r'\bkubernetes\b', r'\bdocker\b'
            ],
            'tools': [
                r'\bgit\b', r'\bjenkins\b', r'\bjira\b', r'\bconfluence\b',
                r'\bslack\b', r'\bpostman\b', r'\bvscode\b', r'\bintellij\b',
                r'\btrello\b', r'\basana\b'
            ],
            'methodologies': [
                r'\bagile\b', r'\bscrum\b', r'\bkanban\b', r'\bdevops\b',
                r'\bci/cd\b', r'\btdd\b', r'\btest.driven\b', r'\bmicroservices\b',
                r'\brest api\b', r'\bgraphql\b'
            ],
            'soft_skills': [
                r'\bleadership\b', r'\bcommunication\b', r'\bteamwork\b',
                r'\bproblem.solving\b', r'\bcritical thinking\b', r'\btime management\b',
                r'\badaptability\b', r'\bcollaboration\b'
            ]
        }
    
    def extract_skills(self, text: str) -> Dict[str, List[str]]:
        """
        Extract skills from text using pattern matching
        
        Args:
            text (str): Input text
            
        Returns:
            Dict[str, List[str]]: Extracted skills by category
        """
        text_lower = text.lower()
        extracted_skills = {}
        
        for category, patterns in self.skill_patterns.items():
            skills = []
            for pattern in patterns:
                matches = re.findall(pattern, text_lower, re.IGNORECASE)
                skills.extend(matches)
            
            # Remove duplicates and clean
            skills = list(set([s.strip() for s in skills if s.strip()]))
            if skills:
                extracted_skills[category] = skills
        
        return extracted_skills
    
    def extract_experience_years(self, text: str) -> List[int]:
        """
        Extract years of experience mentioned in text
        
        Args:
            text (str): Input text
            
        Returns:
            List[int]: List of experience years found
        """
        patterns = [
            r'(\d+)\+?\s*years?\s+(?:of\s+)?experience',
            r'(\d+)\+?\s*yrs?\s+(?:of\s+)?experience',
            r'experience\s+of\s+(\d+)\+?\s*years?',
            r'(\d+)\+?\s*years?\s+in'
        ]
        
        years = []
        for pattern in patterns:
            matches = re.findall(pattern, text.lower())
            years.extend([int(y) for y in matches])
        
        return years
    
    def extract_education(self, text: str) -> List[str]:
        """
        Extract education qualifications
        
        Args:
            text (str): Input text
            
        Returns:
            List[str]: List of education qualifications
        """
        education_patterns = [
            r'\b(?:bachelor|bs|ba|b\.s\.|b\.a\.)\s+(?:in|of)?\s+[\w\s]+',
            r'\b(?:master|ms|ma|m\.s\.|m\.a\.)\s+(?:in|of)?\s+[\w\s]+',
            r'\b(?:phd|ph\.d\.|doctorate)\s+(?:in|of)?\s+[\w\s]+',
            r'\b(?:mba|m\.b\.a\.)',
        ]
        
        education = []
        for pattern in education_patterns:
            matches = re.findall(pattern, text.lower())
            education.extend(matches)
        
        return [e.strip() for e in education]
    
    def extract_contact_info(self, text: str) -> Dict[str, str]:
        """
        Extract contact information
        
        Args:
            text (str): Input text
            
        Returns:
            Dict[str, str]: Contact information
        """
        contact_info = {}
        
        # Email
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        emails = re.findall(email_pattern, text)
        if emails:
            contact_info['email'] = emails[0]
        
        # Phone
        phone_pattern = r'\b(?:\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b'
        phones = re.findall(phone_pattern, text)
        if phones:
            contact_info['phone'] = phones[0]
        
        return contact_info
    
    def fit_tfidf(self, documents: List[str], max_features: int = TFIDF_MAX_FEATURES) -> np.ndarray:
        """
        Fit TF-IDF vectorizer and transform documents
        
        Args:
            documents (List[str]): List of documents
            max_features (int): Maximum number of features
            
        Returns:
            np.ndarray: TF-IDF matrix
        """
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=max_features,
            min_df=TFIDF_MIN_DF,
            max_df=TFIDF_MAX_DF,
            ngram_range=NGRAM_RANGE,
            stop_words='english'
        )
        
        tfidf_matrix = self.tfidf_vectorizer.fit_transform(documents)
        logger.info(f"TF-IDF matrix shape: {tfidf_matrix.shape}")
        
        return tfidf_matrix
    
    def transform_tfidf(self, documents: List[str]) -> np.ndarray:
        """
        Transform documents using fitted TF-IDF vectorizer
        
        Args:
            documents (List[str]): List of documents
            
        Returns:
            np.ndarray: TF-IDF matrix
        """
        if self.tfidf_vectorizer is None:
            raise ValueError("TF-IDF vectorizer not fitted. Call fit_tfidf first.")
        
        return self.tfidf_vectorizer.transform(documents)
    
    def get_top_tfidf_features(self, n: int = 20) -> List[Tuple[str, float]]:
        """
        Get top TF-IDF features
        
        Args:
            n (int): Number of top features
            
        Returns:
            List[Tuple[str, float]]: Top features with scores
        """
        if self.tfidf_vectorizer is None:
            raise ValueError("TF-IDF vectorizer not fitted")
        
        feature_names = self.tfidf_vectorizer.get_feature_names_out()
        return [(feature_names[i], i) for i in range(min(n, len(feature_names)))]
    
    def extract_topics_lda(self, documents: List[str], n_topics: int = 5) -> Tuple[np.ndarray, List[str]]:
        """
        Extract topics using Latent Dirichlet Allocation
        
        Args:
            documents (List[str]): List of documents
            n_topics (int): Number of topics
            
        Returns:
            Tuple[np.ndarray, List[str]]: Document-topic matrix and topic keywords
        """
        # Create count vectorizer for LDA
        self.count_vectorizer = CountVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        
        doc_term_matrix = self.count_vectorizer.fit_transform(documents)
        
        # Fit LDA model
        self.lda_model = LatentDirichletAllocation(
            n_components=n_topics,
            random_state=42,
            max_iter=20
        )
        
        doc_topics = self.lda_model.fit_transform(doc_term_matrix)
        
        # Get top words for each topic
        feature_names = self.count_vectorizer.get_feature_names_out()
        topic_keywords = []
        
        for topic_idx, topic in enumerate(self.lda_model.components_):
            top_indices = topic.argsort()[-10:][::-1]
            top_words = [feature_names[i] for i in top_indices]
            topic_keywords.append(f"Topic {topic_idx}: {', '.join(top_words)}")
        
        logger.info(f"Extracted {n_topics} topics")
        return doc_topics, topic_keywords
    
    def extract_all_features(self, df: pd.DataFrame, text_column: str = 'processed_text') -> pd.DataFrame:
        """
        Extract all features from a dataframe
        
        Args:
            df (pd.DataFrame): Input dataframe
            text_column (str): Name of text column
            
        Returns:
            pd.DataFrame: DataFrame with extracted features
        """
        logger.info("Extracting all features...")
        
        # Extract skills
        df['extracted_skills'] = df[text_column].apply(self.extract_skills)
        
        # Count skills by category
        for category in self.skill_patterns.keys():
            df[f'{category}_count'] = df['extracted_skills'].apply(
                lambda x: len(x.get(category, []))
            )
        
        # Extract experience years
        if 'text' in df.columns or 'description' in df.columns:
            text_col = 'text' if 'text' in df.columns else 'description'
            df['experience_years'] = df[text_col].apply(self.extract_experience_years)
            df['max_experience'] = df['experience_years'].apply(
                lambda x: max(x) if x else 0
            )
        
        # TF-IDF features
        tfidf_matrix = self.fit_tfidf(df[text_column].tolist())
        
        # Get top features for each document
        feature_names = self.tfidf_vectorizer.get_feature_names_out()
        df['top_tfidf_terms'] = [
            [feature_names[i] for i in row.toarray()[0].argsort()[-10:][::-1]]
            for row in tfidf_matrix
        ]
        
        logger.info("Feature extraction complete!")
        return df


if __name__ == "__main__":
    # Example usage
    from preprocessing import TextPreprocessor
    
    extractor = FeatureExtractor()
    preprocessor = TextPreprocessor(use_spacy=False)
    
    # Sample text
    sample_text = """
    Senior Python Developer with 5+ years of experience.
    Expertise in Django, Flask, and RESTful APIs.
    Strong knowledge of AWS, Docker, and Kubernetes.
    Bachelor's degree in Computer Science.
    Email: john.doe@example.com
    """
    
    # Preprocess
    processed = preprocessor.preprocess_text(sample_text)
    
    # Extract features
    skills = extractor.extract_skills(sample_text)
    experience = extractor.extract_experience_years(sample_text)
    education = extractor.extract_education(sample_text)
    contact = extractor.extract_contact_info(sample_text)
    
    print("Extracted Skills:", skills)
    print("Experience Years:", experience)
    print("Education:", education)
    print("Contact Info:", contact)