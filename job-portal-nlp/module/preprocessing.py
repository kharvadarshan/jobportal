"""
Text Preprocessing Module
Handles text cleaning, normalization, tokenization, and lemmatization
"""

import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.stem import WordNetLemmatizer
import spacy
import pandas as pd
from typing import List, Dict, Union
import logging

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')
    
try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')

# Initialize logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TextPreprocessor:
    """
    Comprehensive text preprocessing class for job descriptions and resumes
    """
    
    def __init__(self, use_spacy=True, language='en'):
        """
        Initialize the preprocessor
        
        Args:
            use_spacy (bool): Whether to use spaCy for advanced NLP
            language (str): Language code
        """
        self.use_spacy = use_spacy
        self.language = language
        
        # Initialize NLTK components
        self.stop_words = set(stopwords.words('english'))
        self.lemmatizer = WordNetLemmatizer()
        
        # Initialize spaCy if requested
        if self.use_spacy:
            try:
                self.nlp = spacy.load('en_core_web_sm')
            except OSError:
                logger.warning("spaCy model not found. Run: python -m spacy download en_core_web_sm")
                self.use_spacy = False
                self.nlp = None
        else:
            self.nlp = None
    
    def clean_text(self, text: str) -> str:
        """
        Clean and normalize text
        
        Args:
            text (str): Input text
            
        Returns:
            str: Cleaned text
        """
        if not isinstance(text, str):
            return ""
        
        # Convert to lowercase
        text = text.lower()
        
        # Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        
        # Remove email addresses
        text = re.sub(r'\S+@\S+', '', text)
        
        # Remove special characters but keep spaces
        text = re.sub(r'[^a-zA-Z0-9\s\+\#\.]', ' ', text)
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text
    
    def remove_stopwords(self, tokens: List[str], custom_stopwords: set = None) -> List[str]:
        """
        Remove stopwords from token list
        
        Args:
            tokens (List[str]): List of tokens
            custom_stopwords (set): Additional stopwords to remove
            
        Returns:
            List[str]: Filtered tokens
        """
        stopwords_set = self.stop_words.copy()
        if custom_stopwords:
            stopwords_set.update(custom_stopwords)
        
        return [token for token in tokens if token not in stopwords_set]
    
    def tokenize_nltk(self, text: str) -> List[str]:
        """
        Tokenize text using NLTK
        
        Args:
            text (str): Input text
            
        Returns:
            List[str]: List of tokens
        """
        return word_tokenize(text)
    
    def tokenize_spacy(self, text: str) -> List[str]:
        """
        Tokenize text using spaCy
        
        Args:
            text (str): Input text
            
        Returns:
            List[str]: List of tokens
        """
        if not self.nlp:
            return self.tokenize_nltk(text)
        
        doc = self.nlp(text)
        return [token.text for token in doc]
    
    def lemmatize_nltk(self, tokens: List[str]) -> List[str]:
        """
        Lemmatize tokens using NLTK
        
        Args:
            tokens (List[str]): List of tokens
            
        Returns:
            List[str]: Lemmatized tokens
        """
        return [self.lemmatizer.lemmatize(token) for token in tokens]
    
    def lemmatize_spacy(self, text: str) -> List[str]:
        """
        Lemmatize text using spaCy
        
        Args:
            text (str): Input text
            
        Returns:
            List[str]: Lemmatized tokens
        """
        if not self.nlp:
            tokens = self.tokenize_nltk(text)
            return self.lemmatize_nltk(tokens)
        
        doc = self.nlp(text)
        return [token.lemma_ for token in doc]
    
    def extract_named_entities(self, text: str) -> Dict[str, List[str]]:
        """
        Extract named entities using spaCy
        
        Args:
            text (str): Input text
            
        Returns:
            Dict[str, List[str]]: Dictionary of entity types and their values
        """
        if not self.nlp:
            logger.warning("spaCy not available for NER")
            return {}
        
        doc = self.nlp(text)
        entities = {}
        
        for ent in doc.ents:
            if ent.label_ not in entities:
                entities[ent.label_] = []
            entities[ent.label_].append(ent.text)
        
        return entities
    
    def preprocess_text(self, 
                       text: str, 
                       remove_stopwords: bool = True,
                       lemmatize: bool = True,
                       min_token_length: int = 2) -> Dict[str, Union[str, List[str]]]:
        """
        Complete preprocessing pipeline
        
        Args:
            text (str): Input text
            remove_stopwords (bool): Whether to remove stopwords
            lemmatize (bool): Whether to lemmatize
            min_token_length (int): Minimum token length to keep
            
        Returns:
            Dict: Preprocessed text and tokens
        """
        # Clean text
        cleaned_text = self.clean_text(text)
        
        # Tokenize
        if self.use_spacy and lemmatize:
            tokens = self.lemmatize_spacy(cleaned_text)
        else:
            tokens = self.tokenize_nltk(cleaned_text)
            if lemmatize:
                tokens = self.lemmatize_nltk(tokens)
        
        # Filter tokens
        tokens = [t for t in tokens if len(t) >= min_token_length]
        
        # Remove stopwords if requested
        if remove_stopwords:
            tokens = self.remove_stopwords(tokens)
        
        # Extract entities
        entities = self.extract_named_entities(text) if self.use_spacy else {}
        
        return {
            'original_text': text,
            'cleaned_text': cleaned_text,
            'tokens': tokens,
            'processed_text': ' '.join(tokens),
            'entities': entities,
            'token_count': len(tokens)
        }
    
    def preprocess_dataframe(self, 
                            df: pd.DataFrame, 
                            text_column: str,
                            **kwargs) -> pd.DataFrame:
        """
        Preprocess text in a DataFrame column
        
        Args:
            df (pd.DataFrame): Input dataframe
            text_column (str): Name of text column
            **kwargs: Additional arguments for preprocess_text
            
        Returns:
            pd.DataFrame: DataFrame with preprocessed columns
        """
        logger.info(f"Preprocessing {len(df)} documents...")
        
        results = df[text_column].apply(lambda x: self.preprocess_text(x, **kwargs))
        
        df['cleaned_text'] = results.apply(lambda x: x['cleaned_text'])
        df['tokens'] = results.apply(lambda x: x['tokens'])
        df['processed_text'] = results.apply(lambda x: x['processed_text'])
        df['token_count'] = results.apply(lambda x: x['token_count'])
        
        if self.use_spacy:
            df['entities'] = results.apply(lambda x: x['entities'])
        
        logger.info("Preprocessing complete!")
        return df


# Example usage
if __name__ == "__main__":
    # Initialize preprocessor
    preprocessor = TextPreprocessor(use_spacy=True)
    
    # Example text
    sample_text = """
    Senior Python Developer needed with 5+ years of experience.
    Must have expertise in Django, Flask, and RESTful APIs.
    Experience with AWS, Docker, and Kubernetes is a plus.
    Strong problem-solving skills and team collaboration required.
    """
    
    # Preprocess
    result = preprocessor.preprocess_text(sample_text)
    
    print("Original Text:", result['original_text'])
    print("\nCleaned Text:", result['cleaned_text'])
    print("\nTokens:", result['tokens'][:10])
    print("\nProcessed Text:", result['processed_text'][:100])
    print("\nEntities:", result['entities'])